<?php
if (isset($_SESSION['user_id']) && isset($pdo)) {
    $wbUserId = (int) $_SESSION['user_id'];
    $wbStmt = $pdo->prepare("
        SELECT account_status, warning_note, warned_at, warning_acknowledged
        FROM users
        WHERE id = ?
        LIMIT 1
    ");
    $wbStmt->execute([$wbUserId]);
    $wbUser = $wbStmt->fetch(PDO::FETCH_ASSOC);

    if (
        $wbUser &&
        ($wbUser['account_status'] ?? '') === 'warned' &&
        (int) ($wbUser['warning_acknowledged'] ?? 1) === 0 &&
        trim((string) ($wbUser['warning_note'] ?? '')) !== ''
    ) {
        $wbNote = (string) $wbUser['warning_note'];
        $wbDate = !empty($wbUser['warned_at'])
            ? date('M j, Y \a\t g:i A', strtotime((string) $wbUser['warned_at']))
            : '';
        ?>
        <section class="account-warning-banner" id="accountWarningBanner" role="alert">
            <div class="account-warning-card">
                <div class="account-warning-left">
                    <div class="account-warning-icon" aria-hidden="true">&#9888;</div>
                    <div class="account-warning-content">
                        <span class="account-warning-eyebrow">Community Guideline Notice</span>
                        <h2 class="account-warning-title">Official Warning from Platform Moderation</h2>
                        <p class="account-warning-note">&ldquo;<?php echo htmlspecialchars($wbNote); ?>&rdquo;</p>
                        <?php if ($wbDate !== ''): ?>
                            <span class="account-warning-meta">Issued on <?php echo htmlspecialchars($wbDate); ?> &bull; Please ensure future stories follow community guidelines.</span>
                        <?php endif; ?>
                    </div>
                </div>
                <button type="button" class="account-warning-ack-btn" id="acknowledgeWarningBtn">
                    I Understand
                </button>
            </div>
        </section>
        <script>
            (function () {
                const btn = document.getElementById('acknowledgeWarningBtn');
                const banner = document.getElementById('accountWarningBanner');
                if (!btn || !banner) return;

                btn.addEventListener('click', async () => {
                    btn.disabled = true;
                    btn.textContent = 'Saving...';
                    try {
                        const res = await fetch('api/acknowledge_warning.php', { method: 'POST' });
                        const data = await res.json();
                        if (res.ok && data.success) {
                            banner.classList.add('is-dismissing');
                            setTimeout(() => banner.remove(), 260);
                        } else {
                            btn.disabled = false;
                            btn.textContent = 'I Understand';
                        }
                    } catch (err) {
                        btn.disabled = false;
                        btn.textContent = 'I Understand';
                    }
                });
            })();
        </script>
        <?php
    }
}