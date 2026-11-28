<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id = (int) $_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET') {
        $countStmt = $pdo->prepare("
            SELECT COUNT(*)
            FROM notifications
            WHERE user_id = ? AND is_read = 0
        ");
        $countStmt->execute([$user_id]);
        $unreadCount = (int) $countStmt->fetchColumn();

        $listStmt = $pdo->prepare("
            SELECT
                n.id,
                n.user_id,
                n.actor_id,
                n.memory_id,
                n.comment_id,
                n.type,
                n.is_read,
                n.created_at,
                u.full_name AS actor_name,
                ru.warning_note,
                m.title AS memory_title,
                m.rejection_reason
            FROM notifications n
            LEFT JOIN users u ON u.id = n.actor_id
            INNER JOIN users ru ON ru.id = n.user_id
            LEFT JOIN memories m ON m.id = n.memory_id
            WHERE n.user_id = ?
            ORDER BY n.id DESC
            LIMIT 50
        ");
        $listStmt->execute([$user_id]);
        $rows = $listStmt->fetchAll(PDO::FETCH_ASSOC);

        $notifications = array_map(static function ($row) {
            $actor       = $row['actor_name'] ?: 'Explorer';
            $title       = $row['memory_title'] ?: 'a story';
            $type        = (string) ($row['type'] ?? '');
            $reason      = trim((string) ($row['rejection_reason'] ?? ''));
            $warningNote = trim((string) ($row['warning_note'] ?? ''));

            if ($type === 'story_pending') {
                $message = "{$actor} submitted \"{$title}\" for approval.";
                $targetUrl = "admin.php?review_memory=" . (int) $row['memory_id'];
            } elseif ($type === 'story_approved') {
                $message = "Your story \"{$title}\" was approved and is now live in the Community feed.";
                $targetUrl = "dashboard.php#memory-" . (int) $row['memory_id'];
            } elseif ($type === 'story_rejected') {
                $message = "Your story \"{$title}\" was not approved." . ($reason !== '' ? " Reason: {$reason}" : '');
                $targetUrl = "dashboard.php#memory-" . (int) $row['memory_id'];
            } elseif ($type === 'account_warning') {
                $message = "Admin warning regarding \"{$title}\"." . ($warningNote !== '' ? " Message: {$warningNote}" : '');
                $targetUrl = "my_submissions.php#memory-" . (int) $row['memory_id'];
            } elseif ($type === 'follower_post') {
                $message = "{$actor} shared a new travel story: \"{$title}\".";
                $targetUrl = "community.php#memory-" . (int) $row['memory_id'];
            } elseif ($type === 'new_follower') {
                $message = "{$actor} started following your travel journal.";
                $targetUrl = "public_profile.php?id=" . (int) $row['actor_id'];
            } elseif ($type === 'comment') {
                $message = "{$actor} commented on \"{$title}\".";
                $targetUrl = "community.php#memory-" . (int) $row['memory_id'];
            } else {
                $message = "{$actor} reacted to \"{$title}\".";
                $targetUrl = "community.php#memory-" . (int) $row['memory_id'];
            }

            return [
                'id'               => (int) $row['id'],
                'actor_id'         => (int) $row['actor_id'],
                'actor_name'       => $actor,
                'memory_id'        => (int) $row['memory_id'],
                'memory_title'     => $title,
                'rejection_reason' => $reason,
                'warning_note'     => $warningNote,
                'comment_id'       => $row['comment_id'] !== null ? (int) $row['comment_id'] : null,
                'type'             => $type,
                'message'          => $message,
                'target_url'       => $targetUrl,
                'is_read'          => ((int) $row['is_read']) === 1,
                'created_at'       => $row['created_at']
            ];
        }, $rows);

        echo json_encode([
            'success'       => true,
            'unread_count'  => $unreadCount,
            'notifications' => $notifications
        ]);
        exit();
    }

    if ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $rawInput = is_array($input) ? $input : $_POST;
        $action = $rawInput['action'] ?? 'mark_all_read';

        if ($action === 'mark_read') {
            $notificationId = filter_var($rawInput['notification_id'] ?? 0, FILTER_VALIDATE_INT);
            if (!$notificationId || $notificationId <= 0) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Invalid notification ID.']);
                exit();
            }

            $updStmt = $pdo->prepare("
                UPDATE notifications
                SET is_read = 1
                WHERE id = ? AND user_id = ?
            ");
            $updStmt->execute([$notificationId, $user_id]);
        } else {
            $updAllStmt = $pdo->prepare("
                UPDATE notifications
                SET is_read = 1
                WHERE user_id = ? AND is_read = 0
            ");
            $updAllStmt->execute([$user_id]);
        }

        $countStmt = $pdo->prepare("
            SELECT COUNT(*)
            FROM notifications
            WHERE user_id = ? AND is_read = 0
        ");
        $countStmt->execute([$user_id]);
        $unreadCount = (int) $countStmt->fetchColumn();

        echo json_encode([
            'success'      => true,
            'unread_count' => $unreadCount
        ]);
        exit();
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error handling notifications.']);
}