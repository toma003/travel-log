<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id       = (int) $_SESSION['user_id'];
$title         = trim($_POST['title'] ?? '');
$location_name = trim($_POST['location_name'] ?? '');
$visit_date    = trim($_POST['visit_date'] ?? '');
$story         = trim($_POST['story'] ?? '');
$rating        = max(1, min(5, (int) ($_POST['rating'] ?? 5)));
$latitude      = filter_var($_POST['latitude'] ?? null, FILTER_VALIDATE_FLOAT);
$longitude     = filter_var($_POST['longitude'] ?? null, FILTER_VALIDATE_FLOAT);
$tags          = trim($_POST['tags'] ?? '') ?: 'Adventure';
$visibility    = ($_POST['visibility'] ?? 'private') === 'public' ? 'public' : 'private';
$approval_status = ($visibility === 'public') ? 'pending' : 'approved';

if ($title === '' || $location_name === '' || $visit_date === '' || $story === '' || $latitude === false || $longitude === false) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please fill in all required fields.']);
    exit();
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO memories (user_id, title, location_name, latitude, longitude, visit_date, story, rating, tags, visibility, approval_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$user_id, $title, $location_name, $latitude, $longitude, $visit_date, $story, $rating, $tags, $visibility, $approval_status]);
    $memory_id = (int) $pdo->lastInsertId();

    $uploaded_paths = [];
    $upload_dir = '../uploads/memories/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    $allowed_mimes = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $max_size = 5 * 1024 * 1024;

    if (!empty($_FILES['photos']['name'][0])) {
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $photoStmt = $pdo->prepare("
            INSERT INTO memory_photos (memory_id, user_id, file_path, is_cover)
            VALUES (?, ?, ?, ?)
        ");

        foreach ($_FILES['photos']['tmp_name'] as $idx => $tmp_name) {
            if ($_FILES['photos']['error'][$idx] !== UPLOAD_ERR_OK) continue;
            if ($_FILES['photos']['size'][$idx] > $max_size) continue;

            $mime = $finfo->file($tmp_name);
            if (!isset($allowed_mimes[$mime])) continue;

            $ext = $allowed_mimes[$mime];
            $safe_name = bin2hex(random_bytes(16)) . '.' . $ext;
            if (move_uploaded_file($tmp_name, $upload_dir . $safe_name)) {
                $public_path = 'uploads/memories/' . $safe_name;
                $is_cover = count($uploaded_paths) === 0 ? 1 : 0;
                $photoStmt->execute([$memory_id, $user_id, $public_path, $is_cover]);
                $uploaded_paths[] = $public_path;
            }
        }
    }

    if ($visibility === 'public') {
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
            'approval_status' => $approval_status,
            'photos'          => !empty($uploaded_paths) ? $uploaded_paths : ['css/bg.jpg'],
            'cover_photo'     => $uploaded_paths[0] ?? 'css/bg.jpg',
            'photo_count'     => count($uploaded_paths),
            'updated_at'      => date('Y-m-d H:i:s')
        ]
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to save memory.']);
}