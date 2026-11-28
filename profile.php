<?php
session_start();
require_once 'config/db.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit();
}

$user_id = (int) $_SESSION['user_id'];
$success_msg = $_SESSION['flash_success'] ?? '';
$error_msg   = $_SESSION['flash_error'] ?? '';
unset($_SESSION['flash_success'], $_SESSION['flash_error']);

// Handle Profile Details Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'update_profile') {
    $full_name = trim($_POST['full_name'] ?? '');
    $email     = trim($_POST['email'] ?? '');
    $location  = trim($_POST['location'] ?? '');
    $bio       = trim($_POST['bio'] ?? '');
    $err       = '';

    if ($full_name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $err = 'Please enter a valid full name and email address.';
    } else {
        $dup = $pdo->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
        $dup->execute([$email, $user_id]);

        if ($dup->fetch()) {
            $err = 'That email address is already registered to another account.';
        } else {
            $avatar_sql = '';
            $params = [$full_name, $email, $location, $bio];

            if (!empty($_FILES['avatar']['name'])) {
                if ($_FILES['avatar']['error'] === UPLOAD_ERR_INI_SIZE || $_FILES['avatar']['error'] === UPLOAD_ERR_FORM_SIZE) {
                    $err = 'File exceeds server upload limit. Please pick a smaller image.';
                } elseif ($_FILES['avatar']['error'] !== UPLOAD_ERR_OK) {
                    $err = 'Upload failed (Error code: ' . $_FILES['avatar']['error'] . ').';
                } else {
                    $allowed = [
                        'image/jpeg'  => 'jpg',
                        'image/jpg'   => 'jpg',
                        'image/pjpeg' => 'jpg',
                        'image/png'   => 'png',
                        'image/webp'  => 'webp'
                    ];

                    $mime = '';
                    if (class_exists('finfo')) {
                        $finfo = new finfo(FILEINFO_MIME_TYPE);
                        $mime = (string) $finfo->file($_FILES['avatar']['tmp_name']);
                    } elseif (function_exists('getimagesize')) {
                        $imgInfo = @getimagesize($_FILES['avatar']['tmp_name']);
                        $mime = $imgInfo['mime'] ?? '';
                    } else {
                        $mime = $_FILES['avatar']['type'] ?? '';
                    }

                    if (!isset($allowed[$mime])) {
                        $err = 'Invalid image format. Please upload a JPG, PNG, or WebP file.';
                    } elseif ($_FILES['avatar']['size'] > 5 * 1024 * 1024) {
                        $err = 'Avatar must be under 5MB.';
                    } else {
                        $dir = __DIR__ . '/uploads/avatars/';
                        if (!is_dir($dir)) {
                            mkdir($dir, 0755, true);
                        }

                        $filename = 'user_' . $user_id . '_' . bin2hex(random_bytes(6)) . '.' . $allowed[$mime];
                        if (move_uploaded_file($_FILES['avatar']['tmp_name'], $dir . $filename)) {
                            $avatar_sql = ', avatar_path = ?';
                            $params[] = 'uploads/avatars/' . $filename;
                        } else {
                            $err = 'Could not save uploaded file to uploads/avatars/.';
                        }
                    }
                }
            }

            if ($err === '') {
                $params[] = $user_id;
                $stmt = $pdo->prepare("UPDATE users SET full_name = ?, email = ?, location = ?, bio = ?{$avatar_sql} WHERE id = ?");
                $stmt->execute($params);

                $_SESSION['user_name'] = $full_name;
                $_SESSION['flash_success'] = 'Your profile settings have been updated.';
                header("Location: profile.php");
                exit();
            }
        }
    }

    $_SESSION['flash_error'] = $err;
    header("Location: profile.php");
    exit();
}

// Handle Password Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'change_password') {
    $current_pw = $_POST['current_password'] ?? '';
    $new_pw     = $_POST['new_password'] ?? '';
    $confirm_pw = $_POST['confirm_password'] ?? '';

    if (strlen($new_pw) < 6) {
        $_SESSION['flash_error'] = 'New password must be at least 6 characters long.';
    } elseif ($new_pw !== $confirm_pw) {
        $_SESSION['flash_error'] = 'New password and confirmation do not match.';
    } else {
        $pwStmt = $pdo->prepare("SELECT password FROM users WHERE id = ?");
        $pwStmt->execute([$user_id]);
        $row = $pwStmt->fetch();

        if (!$row || !password_verify($current_pw, $row['password'])) {
            $_SESSION['flash_error'] = 'Your current password is incorrect.';
        } else {
            $hashed = password_hash($new_pw, PASSWORD_DEFAULT);
            $pdo->prepare("UPDATE users SET password = ? WHERE id = ?")->execute([$hashed, $user_id]);
            $_SESSION['flash_success'] = 'Password updated successfully.';
        }
    }

    header("Location: profile.php");
    exit();
}

// Fetch Latest User Data & Travel Counts
$userStmt = $pdo->prepare("SELECT id, full_name, email, bio, location, avatar_path, created_at FROM users WHERE id = ?");
$userStmt->execute([$user_id]);
$user = $userStmt->fetch();

$statStmt = $pdo->prepare("
    SELECT
        COUNT(*) AS total_stories,
        SUM(CASE WHEN visibility = 'public' THEN 1 ELSE 0 END) AS public_stories,
        COUNT(DISTINCT NULLIF(TRIM(location_name), '')) AS unique_places
    FROM memories
    WHERE user_id = ?
");
$statStmt->execute([$user_id]);
$stats = $statStmt->fetch();

$full_name = $user['full_name'] ?? 'Explorer';
$initial = strtoupper(substr(trim($full_name), 0, 1));
$member_since = !empty($user['created_at']) ? date('F Y', strtotime($user['created_at'])) : '2026';

$trips_count  = (int) ($stats['total_stories'] ?? 0);
$public_count = (int) ($stats['public_stories'] ?? 0);
$places_count = (int) ($stats['unique_places'] ?? 0);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Profile Settings — Travel Log</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Shared Base & Modular Profile Stylesheets -->
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/sidebar.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/dashboard/map.css?v=1">
    <link rel="stylesheet" href="css/dashboard/memories.css?v=1">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/profile/layout.css?v=2">
    <link rel="stylesheet" href="css/profile/hero.css?v=3">
    <link rel="stylesheet" href="css/profile/forms.css?v=2">
    <link rel="stylesheet" href="css/notifications.css">
    <link rel="stylesheet" href="css/responsive.css?v=2">
</head>
<body class="dashboard-body">

    <?php
    $active_nav      = 'profile';
    $nav_user_name   = $full_name;
    $nav_search_id   = null;
    $nav_cta_type    = 'link';
    $nav_cta_href    = 'dashboard.php';
    $nav_cta_label   = '+ New Memory';
    include 'includes/app_navbar.php';
    ?>

    <main class="profile-shell">

        <?php if ($success_msg !== ''): ?>
            <div class="profile-alert success">
                <span>✓</span>
                <span><?php echo htmlspecialchars($success_msg); ?></span>
            </div>
        <?php endif; ?>

        <?php if ($error_msg !== ''): ?>
            <div class="profile-alert error">
                <span>!</span>
                <span><?php echo htmlspecialchars($error_msg); ?></span>
            </div>
        <?php endif; ?>

        <!-- Profile hero: passport spread -->
        <section class="profile-hero-card" aria-label="Your travel profile">

            <div class="passport-cover">
                <span class="passport-emblem" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                        <circle cx="12" cy="12" r="10"/>
                        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
                    </svg>
                </span>
                <span class="passport-cover-title">Travel Log</span>

                <div class="profile-avatar-wrap">
                    <div class="profile-avatar-lg">
                        <?php if (!empty($user['avatar_path']) && is_file($user['avatar_path'])): ?>
                            <img src="<?php echo htmlspecialchars($user['avatar_path']); ?>" alt="<?php echo htmlspecialchars($full_name); ?>">
                        <?php else: ?>
                            <?php echo htmlspecialchars($initial); ?>
                        <?php endif; ?>
                    </div>
                    <label for="avatar" class="avatar-camera-btn" title="Change profile photo">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                            <circle cx="12" cy="13" r="3"/>
                        </svg>
                        <span class="visually-hidden">Change profile photo</span>
                    </label>
                </div>

                <span class="passport-tier">Explorer</span>
            </div>

            <div class="passport-page">
                <div class="profile-name-block">
                    <h1><?php echo htmlspecialchars($full_name); ?></h1>
                    <a href="public_profile.php?id=<?php echo $user_id; ?>" class="passport-public-link">View Public Profile ↗</a>
                </div>

                <dl class="passport-fields">
                    <div>
                        <dt>Email</dt>
                        <dd><?php echo htmlspecialchars($user['email'] ?? ''); ?></dd>
                    </div>
                    <div>
                        <dt>Home base</dt>
                        <dd>
                            <?php if (!empty($user['location'])): ?>
                                <?php echo htmlspecialchars($user['location']); ?>
                            <?php else: ?>
                                <a href="#location">Add your home base</a>
                            <?php endif; ?>
                        </dd>
                    </div>
                    <div>
                        <dt>Member since</dt>
                        <dd><?php echo htmlspecialchars($member_since); ?></dd>
                    </div>
                </dl>

                <?php if (!empty($user['bio'])): ?>
                    <p class="profile-bio-text"><?php echo htmlspecialchars($user['bio']); ?></p>
                <?php else: ?>
                    <p class="profile-bio-empty"><a href="#bio">Write a short bio</a> so other travelers know who is behind the stories.</p>
                <?php endif; ?>

                <ul class="passport-stamps">
                    <li class="stamp">
                        <strong><?php echo $trips_count; ?></strong>
                        <span><?php echo $trips_count === 1 ? 'Trip logged' : 'Trips logged'; ?></span>
                    </li>
                    <li class="stamp">
                        <strong><?php echo $public_count; ?></strong>
                        <span>Shared publicly</span>
                    </li>
                    <li class="stamp">
                        <strong><?php echo $places_count; ?></strong>
                        <span><?php echo $places_count === 1 ? 'Place visited' : 'Places visited'; ?></span>
                    </li>
                </ul>
            </div>
        </section>

        <!-- Profile Settings Forms -->
        <div class="profile-settings-grid">

            <!-- Left Card: Personal Information -->
            <section class="settings-card">
                <div class="settings-card-header">
                    <h2>Personal details</h2>
                    <p>This is how you appear in your journal and the community feed.</p>
                </div>

                <form method="POST" action="profile.php" enctype="multipart/form-data" class="settings-form" id="profileForm">
                    <input type="hidden" name="action" value="update_profile">

                    <div class="s-field-row">
                        <div class="s-field">
                            <label for="full_name">Full name</label>
                            <input type="text" id="full_name" name="full_name" value="<?php echo htmlspecialchars($full_name); ?>" required>
                        </div>

                        <div class="s-field">
                            <label for="email">Email address</label>
                            <input type="email" id="email" name="email" value="<?php echo htmlspecialchars($user['email'] ?? ''); ?>" required>
                        </div>
                    </div>

                    <div class="s-field">
                        <label for="location">Home city</label>
                        <input type="text" id="location" name="location" placeholder="e.g., Sylhet, Bangladesh" value="<?php echo htmlspecialchars($user['location'] ?? ''); ?>">
                    </div>

                    <div class="s-field">
                        <div class="s-field-label-row">
                            <label for="bio">Bio</label>
                            <span class="char-hint" id="bioCount"><?php echo strlen($user['bio'] ?? ''); ?> / 280</span>
                        </div>
                        <textarea id="bio" name="bio" rows="3" maxlength="280" placeholder="Favorite landscapes, how you like to travel, where you are headed next"><?php echo htmlspecialchars($user['bio'] ?? ''); ?></textarea>
                    </div>

                    <div class="s-field">
                        <span class="photo-label" id="photoLabel" style="font-size:.84rem;font-weight:600;color:var(--text-dark)">Profile photo</span>
                        <div class="photo-row">
                            <p>JPG, PNG, or WebP, up to 5 MB. Your photo saves as soon as you choose it.</p>
                            <input type="file" id="avatar" name="avatar" class="visually-hidden" accept="image/jpeg,image/png,image/webp" aria-labelledby="photoLabel">
                            <label for="avatar" class="photo-pick-btn">Choose photo</label>
                        </div>
                    </div>

                    <div class="settings-actions">
                        <button type="submit" class="btn-primary-green">Save profile changes</button>
                    </div>
                </form>
            </section>

            <!-- Right Card: Security & Password -->
            <section class="settings-card settings-card--aside">
                <div class="settings-card-header">
                    <h2>Password</h2>
                    <p>Change the password you use to sign in.</p>
                </div>

                <form method="POST" action="profile.php" class="settings-form">
                    <input type="hidden" name="action" value="change_password">

                    <div class="s-field">
                        <label for="current_password">Current password</label>
                        <div class="pw-wrap">
                            <input type="password" id="current_password" name="current_password" autocomplete="current-password" required>
                            <button type="button" class="pw-toggle" data-target="current_password" data-label="current password" aria-label="Show current password" aria-pressed="false">Show</button>
                        </div>
                    </div>

                    <div class="s-field">
                        <div class="s-field-label-row">
                            <label for="new_password">New password</label>
                            <span class="char-hint">At least 6 characters</span>
                        </div>
                        <div class="pw-wrap">
                            <input type="password" id="new_password" name="new_password" minlength="6" autocomplete="new-password" required>
                            <button type="button" class="pw-toggle" data-target="new_password" data-label="new password" aria-label="Show new password" aria-pressed="false">Show</button>
                        </div>
                    </div>

                    <div class="s-field">
                        <label for="confirm_password">Confirm new password</label>
                        <div class="pw-wrap">
                            <input type="password" id="confirm_password" name="confirm_password" minlength="6" autocomplete="new-password" required>
                            <button type="button" class="pw-toggle" data-target="confirm_password" data-label="confirmation" aria-label="Show confirmation" aria-pressed="false">Show</button>
                        </div>
                    </div>

                    <div class="settings-actions">
                        <button type="submit" class="btn-primary-green">Update password</button>
                    </div>
                </form>
            </section>

        </div>
    </main>

    <script src="js/notifications.js"></script>
    <script>
        document.querySelectorAll('.pw-toggle').forEach((btn) => {
            const input = document.getElementById(btn.dataset.target);
            btn.addEventListener('click', () => {
                const reveal = input.type === 'password';
                input.type = reveal ? 'text' : 'password';
                btn.textContent = reveal ? 'Hide' : 'Show';
                btn.setAttribute('aria-pressed', String(reveal));
                btn.setAttribute('aria-label', (reveal ? 'Hide ' : 'Show ') + btn.dataset.label);
            });
        });

        const newPw = document.getElementById('new_password');
        const confirmPw = document.getElementById('confirm_password');
        const checkMatch = () => {
            confirmPw.setCustomValidity(
                confirmPw.value && confirmPw.value !== newPw.value ? 'The two passwords do not match.' : ''
            );
        };
        newPw.addEventListener('input', checkMatch);
        confirmPw.addEventListener('input', checkMatch);

        const bioInput = document.getElementById('bio');
        const bioCount = document.getElementById('bioCount');
        if (bioInput && bioCount) {
            bioInput.addEventListener('input', () => {
                bioCount.textContent = `${bioInput.value.length} / 280`;
            });
        }

        // Auto-compress oversized images in browser before submitting so uploads always succeed
        const avatarInput = document.getElementById('avatar');
        const profileForm = document.getElementById('profileForm');

        if (avatarInput && profileForm) {
            avatarInput.addEventListener('change', () => {
                const file = avatarInput.files[0];
                if (!file) return;


                if (file.size > 5 * 1024 * 1024) {
                    alert('Please select an image under 5MB.');
                    avatarInput.value = '';
                    return;
                }


                if (file.size <= 1.5 * 1024 * 1024) {
                    profileForm.submit();
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = new Image();
                    img.onload = () => {
                        const maxDim = 600;
                        let w = img.width;
                        let h = img.height;
                        if (w > maxDim || h > maxDim) {
                            if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
                            else { w = Math.round(w * maxDim / h); h = maxDim; }
                        }

                        const canvas = document.createElement('canvas');
                        canvas.width = w;
                        canvas.height = h;
                        canvas.getContext('2d').drawImage(img, 0, 0, w, h);

                        canvas.toBlob((blob) => {
                            if (blob) {
                                const dt = new DataTransfer();
                                dt.items.add(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
                                avatarInput.files = dt.files;
                            }
                            profileForm.submit();
                        }, 'image/jpeg', 0.85);
                    };
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);
            });
        }
    </script>

</body>
</html>