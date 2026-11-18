<?php
session_start();
require_once 'config/db.php';

// Redirect to login if user is not authenticated
if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit();
}

$user_id = $_SESSION['user_id'];
$user_name = $_SESSION['user_name'] ?? 'Explorer';
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Journal — Travel Log</title>

    <!-- Google Fonts: Playfair Display (Serif) & Plus Jakarta Sans (UI) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Leaflet.js CSS for Interactive Journey Map -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

    <!-- Your Project Stylesheets -->
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard.css?v=7">
    <link rel="stylesheet" href="css/modal.css?v=2">
</head>

<body class="dashboard-body">

    <!-- top navigation bar -->
    <header class="dash-navbar">
        <div class="dash-nav-left">
            <a href="dashboard.php" class="brand-logo">
                <img src="images/logo.png" alt="Travel Log Logo" class="brand-logo-img">
                <span class="brand-text">Travel <strong>Log</strong></span>
            </a>
        </div>

        <div class="dash-nav-center">
            <div class="view-switcher">
                <button class="view-btn active" data-view="all">Journal & Map</button>
                <button class="view-btn" data-view="cards">Memories Only</button>
                <button class="view-btn" data-view="map">Full Map</button>
            </div>
        </div>

        <div class="dash-nav-right">
            <div class="search-box">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                </svg>
                <input type="text" id="searchInput" placeholder="Search places, stories, tags...">
            </div>

            <button class="btn-primary-green" id="openNewMemoryBtn">
                <span>+ New Memory</span>
            </button>

            <div class="user-menu">
                <div class="user-avatar" title="<?php echo htmlspecialchars($user_name); ?>">
                    <?php echo strtoupper(substr($user_name, 0, 1)); ?>
                </div>
                <a href="logout.php" class="logout-link">Log Out</a>
            </div>
        </div>
    </header>

    <!-- MAIN 2-COLUMN WORKSPACE -->
    <div class="dash-container">

        <!-- LEFT SIDEBAR: STATS & FILTERS -->
        <aside class="dash-sidebar">
            <!-- Journey Stats (2x2 Grid) -->
            <div class="sidebar-card stats-card">
                <h3 class="sidebar-heading">Your Footprint</h3>
                <div class="stats-grid">

                    <!-- Stories -->
                    <div class="stat-item">
                        <span class="stat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                            </svg>
                        </span>
                        <span class="stat-number" id="statMemories">00</span>
                        <span class="stat-label">Stories</span>
                    </div>

                    <!-- Places -->
                    <div class="stat-item">
                        <span class="stat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                        </span>
                        <span class="stat-number" id="statPlaces">00</span>
                        <span class="stat-label">Places</span>
                    </div>

                    <!-- Photos -->
                    <div class="stat-item">
                        <span class="stat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                                <circle cx="12" cy="13" r="3" />
                            </svg>
                        </span>
                        <span class="stat-number" id="statPhotos">00</span>
                        <span class="stat-label">Photos</span>
                    </div>

                    <!-- Countries -->
                    <div class="stat-item">
                        <span class="stat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                                <path d="M2 12h20" />
                            </svg>
                        </span>
                        <span class="stat-number" id="statCountries">00</span>
                        <span class="stat-label">Countries</span>
                    </div>

                </div>
            </div>

            <!-- Multi-Tag & Custom Vibe Filters -->
            <div class="sidebar-card">
                <h3 class="sidebar-heading">Explore by vibe</h3>
                <div class="tag-filter-list" id="tagFilterList">
                    <button class="filter-pill active" data-tag="all">All memories</button>
                    <button class="filter-pill" data-tag="Mountains">⛰️ Mountains</button>
                    <button class="filter-pill" data-tag="Beach">🌊 Beach</button>
                    <button class="filter-pill" data-tag="City">🏙️ City</button>
                    <button class="filter-pill" data-tag="Roadtrip">🚗 Roadtrip</button>
                    <button class="filter-pill" data-tag="Food">🍜 Food</button>
                    <button class="filter-pill" data-tag="Nature">🌿 Nature</button>
                    <button class="filter-pill" data-tag="Photography">📷 Photography</button>
                    <button type="button" class="filter-pill add-vibe-pill" id="openAddVibeBtn">+ Add vibe</button>
                </div>

                <!-- Slim Inline Creator (Hidden until "+ Add vibe" is clicked) -->
                <div class="inline-vibe-creator hidden" id="inlineVibeCreator">
                    <input type="text" id="sidebarVibeInput" placeholder="e.g., Tea Gardens" maxlength="24">
                    <button type="button" class="vibe-confirm-btn" id="saveSidebarVibeBtn" title="Add">✓</button>
                    <button type="button" class="vibe-cancel-btn" id="cancelSidebarVibeBtn" title="Cancel">✕</button>
                </div>
            </div>

            <!-- Year Filter -->
            <div class="sidebar-card">
                <h3 class="sidebar-heading">Timeline</h3>
                <select id="yearFilter" class="dash-select">
                    <option value="all">All Years</option>
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                </select>
            </div>
        </aside>

        <!-- RIGHT MAIN CONTENT AREA -->
        <main class="dash-main">

            <!-- WIDE PERSONAL JOURNAL WELCOME BANNER -->
            <?php
            $first_name = ucfirst(strtolower(explode(' ', trim($user_name))[0]));
            $today_date = date('l, M j, Y');
            ?>
            <section class="welcome-banner">
                <div class="welcome-banner-top">
                    <span class="banner-eyebrow">YOUR PERSONAL JOURNAL</span>
                </div>

                <h1 class="banner-heading">Welcome back, <?php echo htmlspecialchars($first_name); ?>!</h1>
                <p class="banner-subtitle">Your adventures, stories and favorite places are waiting for you.</p>

                <hr class="banner-divider">

                <div class="banner-footer">
                    <div class="banner-quote">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                        <span>Every memory has a story.</span>
                    </div>
                    <span class="banner-date"><?php echo $today_date; ?></span>
                </div>
            </section>

            <!-- INTERACTIVE LEAFLET MAP SECTION -->
            <section class="map-section" id="mapSection">
                <div class="section-header">
                    <div>
                        <h1 class="serif-title">Your Journey Map</h1>
                        <p class="section-subtitle">Click any pin to revisit that chapter of your travels.</p>
                    </div>
                    <span class="pin-counter badge-soft" id="mapPinCount">0 pins dropped</span>
                </div>
                <div class="map-wrapper">
                    <!-- Empty Map State (Shown when 0 pins exist) -->
                    <div class="map-empty-state" id="mapEmptyState">
                        <div class="map-illustration" aria-hidden="true">
                            <svg width="240" height="145" viewBox="0 0 240 145" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <!-- Soft Sky Backdrop -->
                                <rect x="20" y="8" width="200" height="122" rx="16" fill="#DCE6E9" />
                                <!-- Clouds -->
                                <path d="M46 34C46 30.7 48.7 28 52 28C53.2 28 54.3 28.4 55.2 29C56.4 26.6 58.9 25 61.8 25C65.8 25 69 28.2 69 32.2C69 32.5 69 32.8 68.9 33.1C70.7 33.7 72 35.4 72 37.5C72 40 70 42 67.5 42H47.5C44.5 42 42 39.5 42 36.5C42 34.9 43.3 33.8 46 34Z" fill="#FFFFFF" opacity="0.85" />
                                <path d="M168 26C168 23.8 169.8 22 172 22C172.8 22 173.6 22.2 174.2 22.7C175.1 21.1 176.7 20 178.6 20C181.3 20 183.5 22.2 183.5 24.9C183.5 25.1 183.5 25.3 183.4 25.5C184.6 25.9 185.5 27 185.5 28.4C185.5 30.1 184.1 31.5 182.4 31.5H169C167 31.5 165.4 29.9 165.4 27.9C165.4 26.8 166.3 26 168 26Z" fill="#FFFFFF" opacity="0.85" />
                                <!-- Folded Paper Map -->
                                <polygon points="36,112 78,52 120,60 96,118" fill="#F7F5EE" />
                                <polygon points="120,60 162,52 144,112 96,118" fill="#EAE6D9" />
                                <polygon points="162,52 204,112 144,112" fill="#F7F5EE" />
                                <!-- Map River & Parks -->
                                <path d="M52 104C74 96 86 78 106 82C126 86 138 102 176 98" stroke="#8EC5D6" stroke-width="8" stroke-linecap="round" />
                                <path d="M72 68L98 73L92 86L66 80Z" fill="#B7D3BE" />
                                <path d="M148 74L174 84L168 96L142 88Z" fill="#B7D3BE" />
                                <!-- Pin Shadow -->
                                <ellipse cx="142" cy="76" rx="10" ry="4" fill="rgba(30,36,32,0.18)" />
                                <!-- Red Map Pin -->
                                <path d="M142 26C131.5 26 123 34.5 123 45C123 58.5 142 75 142 75C142 75 161 58.5 161 45C161 34.5 152.5 26 142 26Z" fill="#E0433E" />
                                <circle cx="142" cy="45" r="7.5" fill="#DCE6E9" />
                                <!-- Dashed Flight Trail -->
                                <path d="M62 84C76 82 88 76 98 70" stroke="#246B43" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round" />
                                <!-- Vintage Green Biplane -->
                                <g transform="translate(88, 56) rotate(-12)">
                                    <!-- Fuselage -->
                                    <path d="M0 10L34 6L38 14L4 17Z" fill="#246B43" />
                                    <!-- Tail -->
                                    <path d="M0 10L-4 3L4 6Z" fill="#1B5233" />
                                    <!-- Pilot -->
                                    <circle cx="16" cy="5" r="3.5" fill="#2B302C" />
                                    <!-- Biplane Wings -->
                                    <rect x="18" y="0" width="14" height="3.5" rx="1.5" fill="#9C6635" />
                                    <rect x="19" y="13" width="13" height="3.5" rx="1.5" fill="#7D5027" />
                                    <line x1="22" y1="3" x2="22" y2="13" stroke="#5C3A1B" stroke-width="1.5" />
                                    <line x1="29" y1="3" x2="29" y2="13" stroke="#5C3A1B" stroke-width="1.5" />
                                    <!-- Propeller -->
                                    <line x1="39" y1="3" x2="39" y2="17" stroke="#1E2420" stroke-width="2" stroke-linecap="round" />
                                </g>
                            </svg>
                        </div>
                        <h3 class="map-empty-title">Your map is waiting for adventures.</h3>
                        <p class="map-empty-text">Every place you visit can become a pin on your personal travel map. Start saving your memories to see your world take shape.</p>
                        <button type="button" class="btn-primary-green" id="mapEmptyAddBtn">+ Add Your First Memory</button>
                    </div>

                    <!-- Actual Leaflet Map (Hidden until at least 1 pin exists) -->
                    <div id="journeyMap" class="hidden"></div>
                </div>
            </section>

            <!-- MEMORY CARDS GRID SECTION -->
            <section class="memories-section" id="memoriesSection">
                <div class="section-header">
                    <div>
                        <h2 class="serif-title">Saved Memories</h2>
                        <p class="section-subtitle">Your personal archive of stories, snapshots, and places.</p>
                    </div>

                    <div class="memories-toolbar">
                        <!-- Grid / List View Switcher -->
                        <div class="layout-toggle" role="group" aria-label="Layout view">
                            <button type="button" class="layout-btn active" data-layout="grid" title="Grid View">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="3" width="7" height="7" rx="1" />
                                    <rect x="14" y="3" width="7" height="7" rx="1" />
                                    <rect x="3" y="14" width="7" height="7" rx="1" />
                                    <rect x="14" y="14" width="7" height="7" rx="1" />
                                </svg>
                            </button>
                            <button type="button" class="layout-btn" data-layout="list" title="List View">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="8" y1="6" x2="21" y2="6" />
                                    <line x1="8" y1="12" x2="21" y2="12" />
                                    <line x1="8" y1="18" x2="21" y2="18" />
                                    <circle cx="4" cy="6" r="1" />
                                    <circle cx="4" cy="12" r="1" />
                                    <circle cx="4" cy="18" r="1" />
                                </svg>
                            </button>
                        </div>

                        <!-- 4-Way Sort Dropdown -->
                        <select id="sortFilter" class="dash-select small-select">
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="updated">Recently Updated</option>
                            <option value="az">A-Z (Title)</option>
                        </select>
                    </div>
                </div>

                <!-- Dynamic Cards Container -->
                <div class="memories-grid" id="memoriesGrid">

                    <!-- SAMPLE PLACEHOLDER CARD -->
                    <article class="memory-card"
                             data-tags="Mountains,Nature,Photography"
                             data-year="2026"
                             data-date="2026-11-12"
                             data-updated="2026-11-12"
                             data-title="Chasing Waterfalls Across the Border Hills">
                        <div class="card-image-wrap">
                            <img src="css/bg.jpg" alt="Misty Mountains">
                            <span class="card-photo-count">📷 3 photos</span>
                        </div>
                        <div class="card-body">
                            <div class="card-title-row">
                                <h3 class="card-title">Chasing Waterfalls Across the Border Hills</h3>
                                <div class="card-more-wrap">
                                    <button type="button" class="card-more-btn" aria-label="More options">•••</button>
                                    <div class="card-dropdown hidden">
                                        <button type="button" class="dropdown-item edit-action">Read Full Story</button>
                                        <button type="button" class="dropdown-item edit-action">Edit Memory</button>
                                        <button type="button" class="dropdown-item delete-action danger">Delete</button>
                                    </div>
                                </div>
                            </div>
                            <div class="card-location">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#246B43" stroke-width="2.2">
                                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                    <circle cx="12" cy="10" r="3" />
                                </svg>
                                <span>Jaintapur, Sylhet</span>
                            </div>
                            <span class="card-date-text">November 12, 2026</span>
                            <p class="card-excerpt">Watched the morning mist roll down the Meghalaya cliffs while sipping hot tea on the ridge. The sound of distant cascades echoed through the valley...</p>

                            <!-- Multi-Tag Pills on Card -->
                            <div class="card-tags">
                                <span class="mini-tag">⛰️ Mountains</span>
                                <span class="mini-tag">🌿 Nature</span>
                                <span class="mini-tag">📷 Photography</span>
                            </div>
                        </div>
                    </article>

                </div>

                <!-- Empty State (Hidden when memories exist) -->
                <div class="empty-state hidden" id="emptyState">
                    <div class="empty-icon">🧭</div>
                    <h3>No memories logged yet</h3>
                    <p>Every great journey starts with a single pin. Capture your first destination now.</p>
                    <button class="btn-primary-green" id="emptyNewMemoryBtn">+ Log Your First Trip</button>
                </div>
            </section>

        </main>
    </div>

    <!-- Modal include hook -->
    <?php if (file_exists('includes/memory_modal.php')) include 'includes/memory_modal.php'; ?>

    <!-- Leaflet JS & Custom Dashboard Scripts -->
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script src="js/map.js?v=2"></script>
    <script type="module" src="js/dashboard.js"></script>
</body>

</html>