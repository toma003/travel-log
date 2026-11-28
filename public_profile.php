<?php
require_once 'config/db.php';

$profileUserId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$is_logged_in = isset($_SESSION['user_id']);
$current_user_id = $is_logged_in ? (int) $_SESSION['user_id'] : 0;
$fullName = $_SESSION['full_name'] ?? $_SESSION['user_name'] ?? 'Explorer';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Explorer Profile — Travel Log</title>

    <!-- Google Fonts: Playfair Display & Plus Jakarta Sans -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Separated Modular Stylesheets (Matches community.php) -->
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/sidebar.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/dashboard/memories.css?v=1">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/community.css?v=2">
    <link rel="stylesheet" href="css/modal.css?v=4">
    <link rel="stylesheet" href="css/community_social.css">
    <link rel="stylesheet" href="css/report_modal.css?v=2">
    <link rel="stylesheet" href="css/public_profile.css?v=1">
    <?php if ($is_logged_in): ?>
        <link rel="stylesheet" href="css/notifications.css">
    <?php endif; ?>
    <link rel="stylesheet" href="css/responsive.css?v=2">
</head>
<body
    class="dashboard-body <?php echo !$is_logged_in ? 'guest-readonly' : ''; ?>"
    data-logged-in="<?php echo $is_logged_in ? '1' : '0'; ?>"
    data-user-id="<?php echo $current_user_id; ?>"
    data-profile-id="<?php echo $profileUserId; ?>"
>
    <script>
        window.IS_LOGGED_IN = <?php echo $is_logged_in ? 'true' : 'false'; ?>;
        window.CURRENT_USER_ID = <?php echo $current_user_id; ?>;
        window.PUBLIC_PROFILE_ID = <?php echo $profileUserId; ?>;
    </script>

    <?php
    $active_nav      = 'community';
    $nav_user_name   = $fullName;
    $nav_search_id   = 'publicProfileSearch';
    $nav_search_hint = 'Search places, stories, explorers...';
    $nav_cta_type    = 'link';
    $nav_cta_href    = 'community.php';
    $nav_cta_label   = '← Back to Community';
    include 'includes/app_navbar.php';
    ?>

    <main class="pub-profile-shell" id="publicProfileApp">
        <p class="community-loading-msg" id="pubProfileStatus">Loading explorer profile...</p>
    </main>

    <?php if (file_exists('includes/report_modal.php')) include 'includes/report_modal.php'; ?>

    <script src="js/public_profile.js?v=2"></script>
    <script src="js/community_social.js"></script>
    <script src="js/report_story.js?v=1"></script>
    <?php if ($is_logged_in): ?>
        <script src="js/notifications.js"></script>
    <?php endif; ?>
</body>
</html>