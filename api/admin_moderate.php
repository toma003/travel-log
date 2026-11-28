<?php
header('Content-Type: application/json');
require_once '../config/db.php';
require_once '../includes/admin_guard.php';

$adminUser = require_admin(true);
$adminId = (int) $adminUser['id'];

if (($_SERVER['REQUEST_METHOD'] ?? 'POST') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$raw = is_array($input) ? $input : $_POST;

$action = trim((string) ($raw['action'] ?? ''));
$targetType = trim((string) ($raw['target_type'] ?? ''));
$targetId = filter_var($raw['id'] ?? 0, FILTER_VALIDATE_INT);

if (!$targetId || $targetId <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid target ID.']);
    exit();
}

try {
    if ($targetType === 'memory' && $action === 'approve_story') {
        $pdo->beginTransaction();

        $stmt = $pdo->prepare("SELECT id, user_id, approval_status FROM memories WHERE id = ? LIMIT 1 FOR UPDATE");
        $stmt->execute([$targetId]);
        $memory = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$memory) {
            $pdo->rollBack();
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Memory not found.']);
            exit();
        }

        $wasAlreadyApproved = (($memory['approval_status'] ?? '') === 'approved');

        $upd = $pdo->prepare("
            UPDATE memories
            SET approval_status = 'approved',
                visibility = 'public',
                rejection_reason = NULL,
                reviewed_by = ?,
                reviewed_at = NOW()
            WHERE id = ?
        ");
        $upd->execute([$adminId, $targetId]);

        $authorId = (int) $memory['user_id'];
        if (!$wasAlreadyApproved && $authorId > 0 && $authorId !== $adminId) {
            $notif = $pdo->prepare("
                INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type, is_read)
                VALUES (?, ?, ?, NULL, 'story_approved', 0)
            ");
            $notif->execute([$authorId, $adminId, $targetId]);
        }

        // Single batch INSERT to notify all followers of this author when their public travel story goes live
        if ($authorId > 0 && !$wasAlreadyApproved) {
            $folNotif = $pdo->prepare("
                INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type, is_read)
                SELECT DISTINCT follower_id, ?, ?, NULL, 'follower_post', 0
                FROM user_follows
                WHERE following_id = ? AND follower_id > 0 AND follower_id <> ?
            ");
            $folNotif->execute([$authorId, $targetId, $authorId, $authorId]);
        }

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'message' => 'Story approved and author notified.'
        ]);
        exit();
    }

    if ($targetType === 'memory' && $action === 'reject_story') {
        $reason = trim((string) ($raw['rejection_reason'] ?? ''));
        if ($reason === '') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Please enter a rejection reason.']);
            exit();
        }

        $stmt = $pdo->prepare("SELECT id, user_id FROM memories WHERE id = ? LIMIT 1");
        $stmt->execute([$targetId]);
        $memory = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$memory) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Memory not found.']);
            exit();
        }

        $upd = $pdo->prepare("
            UPDATE memories
            SET approval_status = 'rejected',
                visibility = 'private',
                rejection_reason = ?,
                reviewed_by = ?,
                reviewed_at = NOW()
            WHERE id = ?
        ");
        $upd->execute([mb_substr($reason, 0, 500), $adminId, $targetId]);

        $authorId = (int) $memory['user_id'];
        if ($authorId > 0 && $authorId !== $adminId) {
            $notif = $pdo->prepare("
                INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type, is_read)
                VALUES (?, ?, ?, NULL, 'story_rejected', 0)
            ");
            $notif->execute([$authorId, $adminId, $targetId]);
        }

        echo json_encode([
            'success' => true,
            'message' => 'Story rejected and author notified.'
        ]);
        exit();
    }

    if ($targetType === 'memory' && $action === 'toggle_visibility') {
        $stmt = $pdo->prepare("SELECT id, visibility, approval_status FROM memories WHERE id = ? LIMIT 1");
        $stmt->execute([$targetId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$row) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Memory not found.']);
            exit();
        }

        if (($row['approval_status'] ?? '') !== 'approved') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Approve the story before making it public.']);
            exit();
        }

        $nextVisibility = ($row['visibility'] === 'public') ? 'private' : 'public';
        $upd = $pdo->prepare("UPDATE memories SET visibility = ? WHERE id = ?");
        $upd->execute([$nextVisibility, $targetId]);

        echo json_encode([
            'success'    => true,
            'visibility' => $nextVisibility,
            'message'    => "Story visibility set to {$nextVisibility}."
        ]);
        exit();
    }

    if ($targetType === 'memory' && $action === 'delete_memory') {
        $del = $pdo->prepare("DELETE FROM memories WHERE id = ?");
        $del->execute([$targetId]);

        if ($del->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Memory not found.']);
            exit();
        }

        $pdo->prepare("DELETE FROM memory_reports WHERE memory_id = ?")->execute([$targetId]);

        echo json_encode([
            'success' => true,
            'message' => 'Story deleted.'
        ]);
        exit();
    }

    if ($targetType === 'comment' && $action === 'delete_comment') {
        $delReplies = $pdo->prepare("DELETE FROM memory_comments WHERE parent_comment_id = ?");
        $delReplies->execute([$targetId]);

        $del = $pdo->prepare("DELETE FROM memory_comments WHERE id = ?");
        $del->execute([$targetId]);

        if ($del->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Comment not found.']);
            exit();
        }

        echo json_encode([
            'success' => true,
            'message' => 'Comment removed.'
        ]);
        exit();
    }

    if ($targetType === 'user' && $action === 'toggle_role') {
        if ($targetId === $adminId) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'You cannot change your own admin role.']);
            exit();
        }

        $stmt = $pdo->prepare("SELECT id, role FROM users WHERE id = ? LIMIT 1");
        $stmt->execute([$targetId]);
        $userRow = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$userRow) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'User not found.']);
            exit();
        }

        $currentRole = strtolower((string) ($userRow['role'] ?? 'user'));
        $nextRole = ($currentRole === 'admin') ? 'user' : 'admin';

        $upd = $pdo->prepare("UPDATE users SET role = ? WHERE id = ?");
        $upd->execute([$nextRole, $targetId]);

        echo json_encode([
            'success' => true,
            'role'    => $nextRole,
            'message' => "User role updated to {$nextRole}."
        ]);
        exit();
    }

    if ($targetType === 'report' && ($action === 'dismiss_report' || $action === 'review_report')) {
        $nextStatus = ($action === 'dismiss_report') ? 'dismissed' : 'reviewed';
        $upd = $pdo->prepare("UPDATE memory_reports SET status = ? WHERE id = ?");
        $upd->execute([$nextStatus, $targetId]);

        if ($upd->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Report not found.']);
            exit();
        }

        echo json_encode([
            'success' => true,
            'message' => "Report marked as {$nextStatus}."
        ]);
        exit();
    }

    if ($targetType === 'report' && ($action === 'warn_from_report' || $action === 'unpublish_and_warn')) {
        $warningMsg = trim((string) ($raw['warning_message'] ?? ''));
        if ($warningMsg === '') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Please enter a warning message.']);
            exit();
        }

        $repStmt = $pdo->prepare("
            SELECT r.id, r.memory_id, m.user_id AS author_id
            FROM memory_reports r
            INNER JOIN memories m ON m.id = r.memory_id
            WHERE r.id = ?
            LIMIT 1
        ");
        $repStmt->execute([$targetId]);
        $repRow = $repStmt->fetch(PDO::FETCH_ASSOC);

        if (!$repRow) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Reported story not found.']);
            exit();
        }

        $memoryId = (int) $repRow['memory_id'];
        $authorId = (int) $repRow['author_id'];
        $cleanNote = mb_substr($warningMsg, 0, 500);

        $pdo->prepare("UPDATE memory_reports SET status = 'reviewed' WHERE id = ?")->execute([$targetId]);

        if ($action === 'unpublish_and_warn') {
            $pdo->prepare("
                UPDATE memories
                SET approval_status = 'rejected',
                    visibility = 'private',
                    rejection_reason = ?,
                    reviewed_by = ?,
                    reviewed_at = NOW()
                WHERE id = ?
            ")->execute([$cleanNote, $adminId, $memoryId]);
        }

        if ($authorId > 0 && $authorId !== $adminId) {
            $pdo->prepare("
                UPDATE users
                SET account_status = 'warned',
                    warning_note = ?,
                    warned_at = NOW(),
                    warning_acknowledged = 0
                WHERE id = ?
            ")->execute([$cleanNote, $authorId]);

            $pdo->prepare("
                INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type, is_read)
                VALUES (?, ?, ?, NULL, 'account_warning', 0)
            ")->execute([$authorId, $adminId, $memoryId]);
        }

        echo json_encode([
            'success' => true,
            'message' => $action === 'unpublish_and_warn'
                ? 'Story unpublished and warning sent to author.'
                : 'Warning sent to author and report marked reviewed.'
        ]);
        exit();
    }

    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Unsupported moderation action.']);
} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error during moderation.']);
}