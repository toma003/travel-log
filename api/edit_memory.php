<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id       = (int) $_SESSION['user_id'];
$memory_id     = (int) ($_POST['memory_id'] ?? 0);
$title         = trim($_POST['title'] ?? '');
$location_name = trim($_POST['location_name'] ?? '');
$visit_date    = trim($_POST['visit_date'] ?? '');
$story         = trim($_POST['story'] ?? '');
$rating        = max(1, min(5, (int) ($_POST['rating'] ?? 5)));
$latitude      = filter_var($_POST['latitude'] ?? null, FILTER_VALIDATE_FLOAT);
$longitude     = filter_var($_POST['longitude'] ?? null, FILTER_VALIDATE_FLOAT);
$tags          = trim($_POST['tags'] ?? '') ?: 'Adventure';
$visibility    = ($_POST['visibility'] ?? 'private') === 'public' ? 'public' : 'private';

if ($memory_id <= 0 || $title === '' || $location_name === '' || $visit_date === '' || $story === '' || $latitude === false || $longitude === false) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid input data.']);
    exit();
}

// Verify ownership and fetch current visibility & approval state
$check = $pdo->prepare("SELECT id, visibility, approval_status FROM memories WHERE id = ? AND user_id = ?");
$check->execute([$memory_id, $user_id]);
$existing = $check->fetch(PDO::FETCH_ASSOC);
if (!$existing) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Permission denied.']);
    exit();
}

$currentVisibility = (string) ($existing['visibility'] ?? 'private');
$currentApproval   = (string) ($existing['approval_status'] ?? 'pending');
$switchedToPublic  = ($visibility === 'public' && $currentVisibility !== 'public');
$needsApproval     = ($visibility === 'public' && ($switchedToPublic || $currentApproval !== 'approved'));
$nextApproval      = $needsApproval ? 'pending' : (($visibility === 'private' && $currentApproval !== 'approved') ? 'approved' : $currentApproval);

try {
    $pdo->beginTransaction();

    if ($needsApproval) {
        $stmt = $pdo->prepare("
            UPDATE memories
            SET title = ?, location_name = ?, latitude = ?, longitude = ?, visit_date = ?, story = ?, rating = ?, tags = ?, visibility = ?, approval_status = 'pending', rejection_reason = NULL
            WHERE id = ? AND user_id = ?
        ");
        $stmt->execute([$title, $location_name, $latitude, $longitude, $visit_date, $story, $rating, $tags, $visibility, $memory_id, $user_id]);
    } else {
        $stmt = $pdo->prepare("
            UPDATE memories
            SET title = ?, location_name = ?, latitude = ?, longitude = ?, visit_date = ?, story = ?, rating = ?, tags = ?, visibility = ?, approval_status = ?
            WHERE id = ? AND user_id = ?
        ");
        $stmt->execute([$title, $location_name, $latitude, $longitude, $visit_date, $story, $rating, $tags, $visibility, $nextApproval, $memory_id, $user_id]);
    }

    // If user uploaded replacement photos, replace old ones
    if (!empty($_FILES['photos']['name'][0])) {
        $oldStmt = $pdo->prepare("SELECT file_path FROM memory_photos WHERE memory_id = ? AND user_id = ?");
        $oldStmt->execute([$memory_id, $user_id]);
        foreach ($oldStmt->fetchAll(PDO::FETCH_COLUMN) as $oldPath) {
            $fullOld = '../' . $oldPath;
            if (is_file($fullOld)) unlink($fullOld);
        }
        $pdo->prepare("DELETE FROM memory_photos WHERE memory_id = ? AND user_id = ?")->execute([$memory_id, $user_id]);

        $upload_dir = '../uploads/memories/';
        if (!is_dir($upload_dir)) mkdir($upload_dir, 0755, true);

        $allowed_mimes = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        $max_size = 5 * 1024 * 1024;
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $photoStmt = $pdo->prepare("INSERT INTO memory_photos (memory_id, user_id, file_path, is_cover) VALUES (?, ?, ?, ?)");

        $isFirst = true;
        foreach ($_FILES['photos']['tmp_name'] as $idx => $tmp_name) {
            if ($_FILES['photos']['error'][$idx] !== UPLOAD_ERR_OK) continue;
            if ($_FILES['photos']['size'][$idx] > $max_size) continue;
            $mime = $finfo->file($tmp_name);
            if (!isset($allowed_mimes[$mime])) continue;

            $safe_name = bin2hex(random_bytes(16)) . '.' . $allowed_mimes[$mime];
            if (move_uploaded_file($tmp_name, $upload_dir . $safe_name)) {
                $photoStmt->execute([$memory_id, $user_id, 'uploads/memories/' . $safe_name, $isFirst ? 1 : 0]);
                $isFirst = false;
            }
        }
    }

    if ($needsApproval) {
        $adminStmt = $pdo->query("SELECT id FROM users WHERE role = 'admin'");
        $adminIds = $adminStmt->fetchAll(PDO::FETCH_COLUMN);

        if (!empty($adminIds)) {
            $notifStmt = $pdo->prepare("
                INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type, is_read)
                VALUES (?, ?, ?, NULL, 'story_pending', 0)
            ");
            foreach ($adminIds as $adminId) {
                $notifStmt->execute([(int) $adminId, $user_id, $memory_id]);
            }
        }
    }

    $pdo->commit();

    $pStmt = $pdo->prepare("SELECT file_path FROM memory_photos WHERE memory_id = ? ORDER BY is_cover DESC, id ASC");
    $pStmt->execute([$memory_id]);
    $photos = $pStmt->fetchAll(PDO::FETCH_COLUMN);

    echo json_encode([
        'success' => true,
        'memory' => [
            'id'              => $memory_id,
            'title'           => $title,
            'location_name'   => $location_name,
            'latitude'        => $latitude,
            'longitude'       => $longitude,
            'visit_date'      => $visit_date,
            'story'           => $story,
            'rating'          => $rating,
            'tags'            => $tags,
            'visibility'      => $visibility,
            'approval_status' => $needsApproval ? 'pending' : $nextApproval,
            'photos'          => !empty($photos) ? $photos : ['css/bg.jpg'],
            'cover_photo'     => $photos[0] ?? 'css/bg.jpg',
            'photo_count'     => count($photos),
            'updated_at'      => date('Y-m-d H:i:s')
        ]
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update memory.']);
}