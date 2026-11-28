<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Please log in to follow explorers.']);
    exit();
}

if (($_SERVER['REQUEST_METHOD'] ?? 'POST') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$followerId = (int) $_SESSION['user_id'];
$input = json_decode(file_get_contents('php://input'), true);
$raw = is_array($input) ? $input : $_POST;
$followingId = filter_var($raw['user_id'] ?? 0, FILTER_VALIDATE_INT);

if (!$followingId || $followingId <= 0 || $followingId === $followerId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid target user.']);
    exit();
}

try {
    $userCheck = $pdo->prepare("SELECT id FROM users WHERE id = ? LIMIT 1");
    $userCheck->execute([$followingId]);
    if (!$userCheck->fetchColumn()) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Explorer not found.']);
        exit();
    }

    $checkStmt = $pdo->prepare("SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1");
    $checkStmt->execute([$followerId, $followingId]);
    $existingId = $checkStmt->fetchColumn();

    if ($existingId) {
        $delStmt = $pdo->prepare("DELETE FROM user_follows WHERE id = ?");
        $delStmt->execute([$existingId]);
        $isFollowing = false;
    } else {
        $insStmt = $pdo->prepare("INSERT INTO user_follows (follower_id, following_id) VALUES (?, ?)");
        $insStmt->execute([$followerId, $followingId]);
        $isFollowing = true;

        // Attach latest public memory_id (or 0) so INNER/LEFT JOIN in notifications.php stays happy
        $memStmt = $pdo->prepare("SELECT id FROM memories WHERE user_id = ? ORDER BY id DESC LIMIT 1");
        $memStmt->execute([$followingId]);
        $refMemId = (int) ($memStmt->fetchColumn() ?: 0);

        $notifStmt = $pdo->prepare("
            INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type, is_read)
            VALUES (?, ?, ?, NULL, 'new_follower', 0)
        ");
        $notifStmt->execute([$followingId, $followerId, $refMemId]);
    }

    $followersCountStmt = $pdo->prepare("SELECT COUNT(*) FROM user_follows WHERE following_id = ?");
    $followersCountStmt->execute([$followingId]);
    $followersCount = (int) $followersCountStmt->fetchColumn();

    $followingCountStmt = $pdo->prepare("SELECT COUNT(*) FROM user_follows WHERE follower_id = ?");
    $followingCountStmt->execute([$followingId]);
    $followingCount = (int) $followingCountStmt->fetchColumn();

    echo json_encode([
        'success'         => true,
        'is_following'    => $isFollowing,
        'followers_count' => $followersCount,
        'following_count' => $followingCount
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update follow status.']);
}