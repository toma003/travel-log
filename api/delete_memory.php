<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id   = (int) $_SESSION['user_id'];
$memory_id = (int) ($_POST['memory_id'] ?? 0);

if ($memory_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid memory ID.']);
    exit();
}

// Delete physical photos owned by this user
$pStmt = $pdo->prepare("SELECT file_path FROM memory_photos WHERE memory_id = ? AND user_id = ?");
$pStmt->execute([$memory_id, $user_id]);
foreach ($pStmt->fetchAll(PDO::FETCH_COLUMN) as $path) {
    $full = '../' . $path;
    if (is_file($full)) unlink($full);
}

$del = $pdo->prepare("DELETE FROM memories WHERE id = ? AND user_id = ?");
$del->execute([$memory_id, $user_id]);

echo json_encode(['success' => $del->rowCount() > 0]);