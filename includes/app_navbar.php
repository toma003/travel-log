<?php

$is_logged_in    = isset($_SESSION['user_id']);
$is_admin        = $is_logged_in && strtolower((string) ($_SESSION['role'] ?? $_SESSION['user_role'] ?? '')) === 'admin';
$active_nav      = $active_nav ?? 'journal';
$nav_user_name   = $nav_user_name ?? ($_SESSION['user_name'] ?? $_SESSION['full_name'] ?? 'Explorer');
$nav_initial     = strtoupper(substr(trim($nav_user_name), 0, 1));
$nav_search_id   = $nav_search_id ?? null;
$nav_search_hint = $nav_search_hint ?? 'Search places, stories, tags...';
$nav_cta_type    = $nav_cta_type ?? 'none';
$nav_cta_id      = $nav_cta_id ?? '';
$nav_cta_href    = $nav_cta_href ?? 'dashboard.php';
$nav_cta_label   = $nav_cta_label ?? '+ New Memory';
?>

<header class="dash-navbar app-navbar">
    <div class="dash-nav-left">
        <div class="brand-logo" >
            <img src="images/logo.png" alt="Travel Log Logo" class="brand-logo-img">
            <span class="brand-text">Travel <strong>Log</strong></span>
        </div>
    </div>

    <nav class="dash-nav-center" aria-label="Primary navigation">
        <?php if ($is_logged_in): ?>
            <div class="app-nav-pills">
                <a href="index.php" class="app-nav-pill <?php echo $active_nav === 'home' ? 'active' : ''; ?>">Home</a>
                <a href="dashboard.php" class="app-nav-pill <?php echo $active_nav === 'journal' ? 'active' : ''; ?>">My Journal</a>
                <a href="community.php" class="app-nav-pill <?php echo $active_nav === 'community' ? 'active' : ''; ?>">Community</a>
                <a href="profile.php" class="app-nav-pill <?php echo $active_nav === 'profile' ? 'active' : ''; ?>">Profile</a>
                <?php if ($is_admin): ?>
                    <a href="admin.php" class="app-nav-pill <?php echo $active_nav === 'admin' ? 'active' : ''; ?>">Admin Panel</a>
                <?php endif; ?>
            </div>
        <?php else: ?>
            <div class="app-nav-pills">
                <a href="index.php" class="app-nav-pill">Home</a>
                <a href="community.php" class="app-nav-pill active">Community</a>
                <a href="register.php" class="app-nav-pill">Start Journal</a>
            </div>
        <?php endif; ?>
    </nav>

    <div class="dash-nav-right">
        <?php if (!empty($nav_search_id)): ?>
            <div class="search-box app-nav-search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                </svg>
                <input type="text" id="<?php echo htmlspecialchars($nav_search_id); ?>" placeholder="<?php echo htmlspecialchars($nav_search_hint); ?>">
            </div>
        <?php endif; ?>

        <?php if ($is_logged_in): ?>
            <?php if ($nav_cta_type === 'button'): ?>
                <button type="button" class="btn-primary-green app-nav-cta" id="<?php echo htmlspecialchars($nav_cta_id); ?>">
                    <span><?php echo htmlspecialchars($nav_cta_label); ?></span>
                </button>
            <?php elseif ($nav_cta_type === 'link'): ?>
                <a href="<?php echo htmlspecialchars($nav_cta_href); ?>" class="btn-primary-green app-nav-cta">
                    <span><?php echo htmlspecialchars($nav_cta_label); ?></span>
                </a>
            <?php endif; ?>

            <!-- Unified Account Dropdown Menu -->
            <div class="account-dropdown-wrap">
                <button type="button" class="account-trigger" id="accountMenuBtn" aria-expanded="false">
                    <div class="user-avatar">
                        <?php echo htmlspecialchars($nav_initial); ?>
                    </div>
                    <svg class="account-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </button>

                <div class="account-menu hidden" id="accountDropdown">
                    <div class="account-menu-header">
                        <strong><?php echo htmlspecialchars($nav_user_name); ?></strong>
                        <span><?php echo $is_admin ? 'Administrator' : 'Personal Travel Journal'; ?></span>
                    </div>
                    <div class="account-menu-divider"></div>
                    <a href="index.php" class="account-menu-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                            <polyline points="9 22 9 12 15 12 15 22"/>
                        </svg>
                        <span>Home</span>
                    </a>
                    <a href="dashboard.php" class="account-menu-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                        <span>My Journal</span>
                    </a>
                    <a href="my_submissions.php" class="account-menu-item <?php echo $active_nav === 'submissions' ? 'active' : ''; ?>">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <path d="m9 15 2 2 4-4"/>
                        </svg>
                        <span>My Submissions</span>
                    </a>
                    <a href="community.php" class="account-menu-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="2" y1="12" x2="22" y2="12"/>
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                        </svg>
                        <span>Community Feed</span>
                    </a>
                    <a href="profile.php" class="account-menu-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                        </svg>
                        <span>Profile Settings</span>
                    </a>
                    <?php if ($is_admin): ?>
                        <a href="admin.php" class="account-menu-item">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                            </svg>
                            <span>Admin Panel</span>
                        </a>
                    <?php endif; ?>
                    <div class="account-menu-divider"></div>
                    <a href="logout.php" class="account-menu-item danger">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                            <polyline points="16 17 21 12 16 7"/>
                            <line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        <span>Log Out</span>
                    </a>
                </div>
            </div>
        <?php else: ?>
            <a href="login.php" class="app-nav-login-link">Log In</a>
            <a href="register.php" class="btn-primary-green app-nav-cta">Sign Up</a>
        <?php endif; ?>
    </div>
</header>

<script>
    (function () {
        const accountBtn = document.getElementById('accountMenuBtn');
        const accountMenu = document.getElementById('accountDropdown');
        if (!accountBtn || !accountMenu || accountBtn.dataset.bound === '1') return;
        accountBtn.dataset.bound = '1';

        accountBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !accountMenu.classList.contains('hidden');
            accountMenu.classList.toggle('hidden', isOpen);
            accountBtn.setAttribute('aria-expanded', String(!isOpen));
        });

        document.addEventListener('click', (e) => {
            if (!accountMenu.contains(e.target) && !accountBtn.contains(e.target)) {
                accountMenu.classList.add('hidden');
                accountBtn.setAttribute('aria-expanded', 'false');
            }
        });
    })();
</script>
