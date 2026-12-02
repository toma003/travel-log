<?php
require_once 'config/db.php';

$is_logged_in = isset($_SESSION['user_id']);
$current_user_id = $is_logged_in ? (int) $_SESSION['user_id'] : 0;
$fullName = $_SESSION['full_name'] ?? $_SESSION['user_name'] ?? 'Explorer';
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Travel Community — Travel Log</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/sidebar.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/dashboard/map.css?v=1">
    <link rel="stylesheet" href="css/dashboard/memories.css?v=1">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/community.css?v=4">
    <link rel="stylesheet" href="css/modal.css?v=4">
    <link rel="stylesheet" href="css/community_social.css">
    <link rel="stylesheet" href="css/report_modal.css?v=2">
    <?php if ($is_logged_in): ?>
        <link rel="stylesheet" href="css/notifications.css">
    <?php endif; ?>
    <link rel="stylesheet" href="css/responsive.css?v=1">
</head>

<body
    class="dashboard-body <?php echo !$is_logged_in ? 'guest-readonly' : ''; ?>"
    data-logged-in="<?php echo $is_logged_in ? '1' : '0'; ?>"
    data-user-id="<?php echo $current_user_id; ?>"
>
    <script>
        window.CURRENT_USER_ID = <?php echo $current_user_id; ?>;
        window.IS_LOGGED_IN = <?php echo $is_logged_in ? 'true' : 'false'; ?>;
    </script>

    <?php
    $active_nav      = 'community';
    $nav_user_name   = $fullName;
    $nav_search_id   = 'communitySearch';
    $nav_search_hint = 'Search places, stories, explorers...';
    $nav_cta_type    = 'link';
    $nav_cta_href    = 'dashboard.php';
    $nav_cta_label   = '+ Share a Story';
    include 'includes/app_navbar.php';
    ?>

    <main class="community-shell">

        <?php if (!$is_logged_in): ?>
            <div class="guest-preview-banner">
                <span><strong>Preview mode:</strong> you're browsing as a guest. <a href="register.php">Create a free account</a> or <a href="login.php">log in</a> to like, comment, report, and pin your own trips.</span>
            </div>
        <?php endif; ?>

        <header class="cm-head">
            <h1 class="cm-title">Journeys, shared.</h1>
            <p class="cm-lede">
                <strong id="commStatStories">00</strong> stories from
                <strong id="commStatExplorers">00</strong> explorers,
                rated <strong id="commStatAvgRating">5.0 ★</strong> on average.
            </p>
        </header>

        <section class="community-feed-layout">

            <!-- Filters -->
            <div class="cm-filters" role="region" aria-label="Filter stories">
                <div class="filter-pill-group" id="communityVibeBar">
                    <button type="button" class="filter-pill active" data-vibe="all">All</button>
                    <button type="button" class="filter-pill" data-vibe="Mountains">Mountains</button>
                    <button type="button" class="filter-pill" data-vibe="Beach">Beach</button>
                    <button type="button" class="filter-pill" data-vibe="City">City</button>
                    <button type="button" class="filter-pill" data-vibe="Roadtrip">Roadtrip</button>
                    <button type="button" class="filter-pill" data-vibe="Food">Food</button>
                    <button type="button" class="filter-pill" data-vibe="Nature">Nature</button>
                    <button type="button" class="filter-pill" data-vibe="Photography">Photography</button>
                    <button type="button" class="filter-pill add-vibe-pill" id="communityOpenAddVibeBtn">+ Add vibe</button>
                </div>

                <div class="cm-selects">
                    <select id="communityRatingFilter" class="dash-select" aria-label="Minimum rating">
                        <option value="0">Any rating</option>
                        <option value="5">5 stars only</option>
                        <option value="4">4 stars &amp; above</option>
                        <option value="3">3 stars &amp; above</option>
                    </select>
                    <select id="communitySortFilter" class="dash-select" aria-label="Sort stories">
                        <option value="newest">Newest first</option>
                        <option value="highest_rated">Highest rated</option>
                        <option value="oldest">Oldest first</option>
                        <option value="az">Title A–Z</option>
                    </select>
                </div>

                <div class="inline-vibe-creator hidden" id="communityInlineVibeCreator">
                    <input type="text" id="communitySidebarVibeInput" placeholder="e.g., Tea Gardens" maxlength="24">
                    <button type="button" class="vibe-confirm-btn" id="communitySaveVibeBtn" title="Add">✓</button>
                    <button type="button" class="vibe-cancel-btn" id="communityCancelVibeBtn" title="Cancel">✕</button>
                </div>
            </div>

            <!-- Stories (left) + map that follows them (right) -->
            <div class="cm-split">

                <div class="community-feed-main">
                    <p class="cm-result-count" id="communityResultCount" aria-live="polite"></p>

                    <div class="community-grid" id="communityGrid" aria-busy="true">
                        <div class="cm-skeleton"></div>
                        <div class="cm-skeleton"></div>
                        <div class="cm-skeleton"></div>
                        <div class="cm-skeleton"></div>
                    </div>

                    <div class="empty-state hidden" id="communityEmptyState">
                        <div class="empty-icon">🌍</div>
                        <h3>No stories match these filters</h3>
                        <p>Clear the search box, or pick another vibe or rating.</p>
                    </div>
                </div>

                <aside class="cm-map-col" aria-label="Map of public stories">
                    <div id="communityMap"></div>
                    <span class="cm-map-count" id="communityPinCount">0 public pins</span>
                </aside>

            </div>
        </section>

    </main>

    <?php if (file_exists('includes/report_modal.php')) include 'includes/report_modal.php'; ?>

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script type="module" src="js/community.js?v=6"></script>
    <script src="js/community_social.js"></script>
    <script src="js/report_story.js?v=1"></script>
    <?php if ($is_logged_in): ?>
        <script src="js/notifications.js"></script>
    <?php else: ?>
        <script>
            document.addEventListener('click', (e) => {
                const blocked = e.target.closest('.reaction-btn, .like-btn, .comment-submit-btn, [data-action="react"], [data-action="like"]');
                if (blocked) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    if (confirm('Create a free Travel Log account or log in to react and comment on stories. Go to Login now?')) {
                        window.location.href = 'login.php';
                    }
                }
            }, true);

            document.addEventListener('submit', (e) => {
                if (e.target.closest('.comment-form, #commentForm')) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    window.location.href = 'login.php';
                }
            }, true);
        </script>
    <?php endif; ?>
</body>

</html>