<?php
header('Content-Type: application/json');
require_once '../config/db.php';

$targetUserId = isset($_GET['user_id']) ? (int) $_GET['user_id'] : 0;
if ($targetUserId <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid user ID.']);
    exit();
}

$viewerId = isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : 0;

// 1. Fetch safe public profile fields only
$uStmt = $pdo->prepare("
    SELECT
        id,
        full_name,
        bio,
        location,
        avatar_path,
        created_at
    FROM users
    WHERE id = ?
    LIMIT 1
");
$uStmt->execute([$targetUserId]);
$profile = $uStmt->fetch();

if (!$profile) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Explorer not found.']);
    exit();
}

// 2. Fetch ONLY approved public memories belonging to this user
$mStmt = $pdo->prepare("
    SELECT
        m.id,
        m.user_id,
        u.full_name AS author_name,
        m.title,
        m.location_name,
        m.latitude,
        m.longitude,
        m.visit_date,
        m.story,
        m.rating,
        m.tags,
        m.visibility,
        m.approval_status,
        m.updated_at,
        (SELECT file_path FROM memory_photos WHERE memory_id = m.id ORDER BY is_cover DESC, id ASC LIMIT 1) AS cover_photo,
        (SELECT COUNT(*) FROM memory_photos WHERE memory_id = m.id) AS photo_count,
        (SELECT COUNT(*) FROM memory_reactions WHERE memory_id = m.id AND reaction_type = 'heart') AS reaction_count,
        (SELECT COUNT(*) FROM memory_reactions WHERE memory_id = m.id AND reaction_type = 'heart' AND user_id = ?) AS user_reacted_num,
        (SELECT COUNT(*) FROM memory_comments WHERE memory_id = m.id) AS comment_count
    FROM memories m
    JOIN users u ON u.id = m.user_id
    WHERE m.user_id = ?
      AND m.visibility = 'public'
      AND m.approval_status = 'approved'
    ORDER BY m.visit_date DESC, m.id DESC
");
$mStmt->execute([$viewerId, $targetUserId]);
$memories = $mStmt->fetchAll();

$totalReactions = 0;
$ratingSum = 0;

foreach ($memories as &$mem) {
    $pStmt = $pdo->prepare("SELECT file_path FROM memory_photos WHERE memory_id = ? ORDER BY is_cover DESC, id ASC");
    $pStmt->execute([$mem['id']]);
    $photos = $pStmt->fetchAll(PDO::FETCH_COLUMN);

    $rating = (int) ($mem['rating'] ?? 5);
    $reactions = (int) ($mem['reaction_count'] ?? 0);

    $mem['rating'] = $rating;
    $mem['photo_count'] = count($photos);
    $mem['photos'] = !empty($photos) ? $photos : ['css/bg.jpg'];
    $mem['cover_photo'] = $mem['photos'][0];
    $mem['reaction_count'] = $reactions;
    $mem['user_reacted'] = ((int) ($mem['user_reacted_num'] ?? 0)) > 0;
    $mem['comment_count'] = (int) ($mem['comment_count'] ?? 0);
    unset($mem['user_reacted_num']);

    $totalReactions += $reactions;
    $ratingSum += $rating;
}
unset($mem);

$storyCount = count($memories);
$avgRating = $storyCount > 0 ? round($ratingSum / $storyCount, 1) : null;

$followersStmt = $pdo->prepare("SELECT COUNT(*) FROM user_follows WHERE following_id = ?");
$followersStmt->execute([$targetUserId]);
$followersCount = (int) $followersStmt->fetchColumn();

$followingStmt = $pdo->prepare("SELECT COUNT(*) FROM user_follows WHERE follower_id = ?");
$followingStmt->execute([$targetUserId]);
$followingCount = (int) $followingStmt->fetchColumn();

$isFollowing = false;
if ($viewerId > 0 && $viewerId !== $targetUserId) {
    $fCheck = $pdo->prepare("SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1");
    $fCheck->execute([$viewerId, $targetUserId]);
    $isFollowing = (bool) $fCheck->fetchColumn();
}

echo json_encode([
    'success' => true,
    'is_own_profile' => ($viewerId > 0 && $viewerId === $targetUserId),
    'is_following' => $isFollowing,
    'profile' => [
        'id' => (int) $profile['id'],
        'full_name' => $profile['full_name'] ?: 'Explorer',
        'bio' => $profile['bio'] ?? '',
        'location' => $profile['location'] ?? '',
        'avatar_path' => $profile['avatar_path'] ?: '',
        'member_since' => $profile['created_at'] ?? ''
    ],
    'stats' => [
        'public_stories' => $storyCount,
        'total_likes' => $totalReactions,
        'avg_rating' => $avgRating,
        'followers' => $followersCount,
        'following' => $followingCount
    ],
    'memories' => $memories
]);