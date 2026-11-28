<?php
header('Content-Type: application/json');
require_once '../config/db.php';

$mode = $_GET['mode'] ?? 'mine';

if ($mode !== 'public' && !isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id = isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : 0;

if ($mode === 'public') {
    // Public Community Query: strictly returns ONLY approved public memories, with followed authors pinned first
    $stmt = $pdo->prepare("
        SELECT
            m.id, m.user_id, u.full_name AS author_name,
            m.title, m.location_name, m.latitude, m.longitude,
            m.visit_date, m.story, m.rating, m.tags, m.visibility, m.approval_status, m.updated_at,
            (SELECT file_path FROM memory_photos WHERE memory_id = m.id ORDER BY is_cover DESC, id ASC LIMIT 1) AS cover_photo,
            (SELECT COUNT(*) FROM memory_photos WHERE memory_id = m.id) AS photo_count,
            (SELECT COUNT(*) FROM memory_reactions WHERE memory_id = m.id AND reaction_type = 'heart') AS reaction_count,
            (SELECT COUNT(*) FROM memory_reactions WHERE memory_id = m.id AND reaction_type = 'heart' AND user_id = ?) AS user_reacted_num,
            (SELECT COUNT(*) FROM memory_comments WHERE memory_id = m.id) AS comment_count,
            (SELECT COUNT(*) FROM user_follows WHERE follower_id = ? AND following_id = m.user_id) AS is_following_num
        FROM memories m
        JOIN users u ON u.id = m.user_id
        WHERE m.visibility = 'public' AND m.approval_status = 'approved'
        ORDER BY is_following_num DESC, m.visit_date DESC, m.id DESC
    ");
    $stmt->execute([$user_id, $user_id]);
} else {
    // Personal Dashboard Query: strictly scoped to the logged-in owner
    $stmt = $pdo->prepare("
        SELECT
            m.id, m.user_id, m.title, m.location_name, m.latitude, m.longitude,
            m.visit_date, m.story, m.rating, m.tags, m.visibility, m.approval_status, m.rejection_reason, m.updated_at,
            u.warning_note,
            (SELECT file_path FROM memory_photos WHERE memory_id = m.id ORDER BY is_cover DESC, id ASC LIMIT 1) AS cover_photo,
            (SELECT COUNT(*) FROM memory_photos WHERE memory_id = m.id) AS photo_count
        FROM memories m
        JOIN users u ON u.id = m.user_id
        WHERE m.user_id = ?
        ORDER BY m.visit_date DESC, m.id DESC
    ");
    $stmt->execute([$user_id]);
}

$memories = $stmt->fetchAll();

foreach ($memories as &$mem) {
    $pStmt = $pdo->prepare("SELECT file_path FROM memory_photos WHERE memory_id = ? ORDER BY is_cover DESC, id ASC");
    $pStmt->execute([$mem['id']]);
    $photos = $pStmt->fetchAll(PDO::FETCH_COLUMN);

    $mem['rating'] = (int) ($mem['rating'] ?? 5);
    $mem['photo_count'] = count($photos);
    $mem['photos'] = !empty($photos) ? $photos : ['css/bg.jpg'];
    $mem['cover_photo'] = $mem['photos'][0];
    $mem['reaction_count'] = (int) ($mem['reaction_count'] ?? 0);
    $mem['user_reacted'] = ((int) ($mem['user_reacted_num'] ?? 0)) > 0;
    $mem['comment_count'] = (int) ($mem['comment_count'] ?? 0);
    $mem['is_following_author'] = ((int) ($mem['is_following_num'] ?? 0)) > 0;
    unset($mem['user_reacted_num'], $mem['is_following_num']);
}

echo json_encode(['success' => true, 'memories' => $memories]);