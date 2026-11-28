<?php
header('Content-Type: application/json');
require_once '../config/db.php';
require_once '../includes/admin_guard.php';

require_admin(true);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

try {
    $totalUsers      = (int) $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $adminUsers      = (int) $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin'")->fetchColumn();
    $totalMemories   = (int) $pdo->query("SELECT COUNT(*) FROM memories")->fetchColumn();
    $pendingApproval = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE approval_status = 'pending'")->fetchColumn();
    $publicMemories  = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE visibility = 'public' AND approval_status = 'approved'")->fetchColumn();
    $totalComments   = (int) $pdo->query("SELECT COUNT(*) FROM memory_comments")->fetchColumn();
    $unreadNotifs    = (int) $pdo->query("SELECT COUNT(*) FROM notifications WHERE is_read = 0")->fetchColumn();

    $usersStmt = $pdo->query("
        SELECT
            u.id,
            u.full_name,
            u.email,
            u.location,
            u.role,
            u.created_at,
            (SELECT COUNT(*) FROM memories m WHERE m.user_id = u.id) AS memory_count
        FROM users u
        ORDER BY u.id DESC
        LIMIT 50
    ");
    $users = $usersStmt->fetchAll(PDO::FETCH_ASSOC);

    $memoriesStmt = $pdo->query("
        SELECT
            m.id,
            m.user_id,
            u.full_name AS author_name,
            u.email AS author_email,
            m.title,
            m.location_name,
            m.story,
            m.tags,
            m.visibility,
            m.approval_status,
            m.rejection_reason,
            m.rating,
            m.visit_date,
            m.created_at,
            m.updated_at,
            (SELECT COUNT(*) FROM memory_comments c WHERE c.memory_id = m.id) AS comment_count,
            (SELECT COUNT(*) FROM memory_reactions r WHERE r.memory_id = m.id) AS reaction_count
        FROM memories m
        INNER JOIN users u ON u.id = m.user_id
        ORDER BY m.id DESC
        LIMIT 50
    ");
    $memories = $memoriesStmt->fetchAll(PDO::FETCH_ASSOC);

    // Attach photos per memory cleanly without duplicating rows
    $photosByMemory = [];
    if (!empty($memories)) {
        $memIds = array_map(static fn($row) => (int) $row['id'], $memories);
        $placeholders = implode(',', array_fill(0, count($memIds), '?'));
        $photoStmt = $pdo->prepare("SELECT id, memory_id, photo_path FROM memory_photos WHERE memory_id IN ($placeholders) ORDER BY id ASC");
        $photoStmt->execute($memIds);
        foreach ($photoStmt->fetchAll(PDO::FETCH_ASSOC) as $p) {
            $photosByMemory[(int) $p['memory_id']][] = $p['photo_path'];
        }
    }

    foreach ($memories as &$mem) {
        $mem['photos'] = $photosByMemory[(int) $mem['id']] ?? [];
    }
    unset($mem);

    $commentsStmt = $pdo->query("
        SELECT
            c.id,
            c.memory_id,
            c.user_id,
            c.parent_comment_id,
            c.body,
            c.created_at,
            u.full_name AS author_name,
            m.title AS memory_title
        FROM memory_comments c
        INNER JOIN users u ON u.id = c.user_id
        INNER JOIN memories m ON m.id = c.memory_id
        ORDER BY c.id DESC
        LIMIT 50
    ");
    $comments = $commentsStmt->fetchAll(PDO::FETCH_ASSOC);

    $reportsStmt = $pdo->query("
        SELECT
            r.id,
            r.memory_id,
            r.reporter_user_id,
            r.reason,
            r.details,
            r.status,
            r.created_at,
            m.title AS story_title,
            m.location_name,
            u.full_name AS reporter_name
        FROM memory_reports r
        INNER JOIN memories m ON m.id = r.memory_id
        LEFT JOIN users u ON u.id = r.reporter_user_id
        ORDER BY FIELD(r.status, 'pending', 'reviewed', 'dismissed'), r.id DESC
        LIMIT 50
    ");
    $reports = $reportsStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'stats'   => [
            'total_users'          => $totalUsers,
            'admin_users'          => $adminUsers,
            'total_memories'       => $totalMemories,
            'pending_approval'     => $pendingApproval,
            'public_memories'      => $publicMemories,
            'total_comments'       => $totalComments,
            'unread_notifications' => $unreadNotifs
        ],
        'users'    => $users,
        'memories' => $memories,
        'comments' => $comments,
        'reports'  => $reports
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not load admin overview.']);
}