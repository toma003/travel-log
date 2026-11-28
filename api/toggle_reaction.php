<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$memory_id = filter_var($input['memory_id'] ?? $_POST['memory_id'] ?? 0, FILTER_VALIDATE_INT);
$reaction_type = 'heart';
$user_id = (int) $_SESSION['user_id'];

if (!$memory_id || $memory_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid memory ID.']);
    exit();
}

try {
    // Ensure the memory exists and is public
    $memStmt = $pdo->prepare("SELECT id, user_id FROM memories WHERE id = ? AND visibility = 'public' LIMIT 1");
    $memStmt->execute([$memory_id]);
    $memRow = $memStmt->fetch(PDO::FETCH_ASSOC);
    if (!$memRow) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Public memory not found.']);
        exit();
    }
    $storyOwnerId = (int) $memRow['user_id'];

    $checkStmt = $pdo->prepare("
        SELECT id FROM memory_reactions
        WHERE memory_id = ? AND user_id = ? AND reaction_type = ?
        LIMIT 1
    ");
    $checkStmt->execute([$memory_id, $user_id, $reaction_type]);
    $existing = $checkStmt->fetch();

    if ($existing) {
        $delStmt = $pdo->prepare("DELETE FROM memory_reactions WHERE id = ?");
        $delStmt->execute([(int) $existing['id']]);
        $reacted = false;

        if ($storyOwnerId !== $user_id) {
            $delNotifStmt = $pdo->prepare("
                DELETE FROM notifications
                WHERE user_id = ? AND actor_id = ? AND memory_id = ? AND type = 'reaction' AND is_read = 0
            ");
            $delNotifStmt->execute([$storyOwnerId, $user_id, $memory_id]);
        }
    } else {
        $insStmt = $pdo->prepare("
            INSERT INTO memory_reactions (memory_id, user_id, reaction_type)
            VALUES (?, ?, ?)
        ");
        $insStmt->execute([$memory_id, $user_id, $reaction_type]);
        $reacted = true;

        if ($storyOwnerId !== $user_id) {
            $notifStmt = $pdo->prepare("
                INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type)
                VALUES (?, ?, ?, NULL, 'reaction')
            ");
            $notifStmt->execute([$storyOwnerId, $user_id, $memory_id]);
        }
    }

    $countStmt = $pdo->prepare("
        SELECT COUNT(*) FROM memory_reactions
        WHERE memory_id = ? AND reaction_type = ?
    ");
    $countStmt->execute([$memory_id, $reaction_type]);
    $reaction_count = (int) $countStmt->fetchColumn();

    echo json_encode([
        'success'        => true,
        'memory_id'      => $memory_id,
        'reacted'        => $reacted,
        'reaction_count' => $reaction_count
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not update reaction.']);
}