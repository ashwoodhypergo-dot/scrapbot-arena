/**
 * Clean pluggable Rewarded Ad Manager.
 * Supports:
 * 1) Capacitor / Android AdMob bridge (`window.ScrapBotAdMob.showRewarded(placementId)`)
 * 2) Google AdSense H5 Games Ads (`window.adBreak`)
 * 3) Built-in 3-second Demo Ad Preview overlay so you can test every ad loop offline!
 */
export function isAdAvailable(adMode = 'demo') {
  if (adMode === 'demo') return true;
  if (!navigator.onLine) return false;
  return Boolean(window.ScrapBotAdMob?.showRewarded || typeof window.adBreak === 'function');
}

export async function showRewardedAd({ placementId, rewardLabel, adMode = 'demo' }) {
  // 1. Native Android AdMob bridge (when packaged with Capacitor)
  if (adMode === 'live' && window.ScrapBotAdMob?.showRewarded) {
    return Boolean(await window.ScrapBotAdMob.showRewarded(placementId));
  }

  // 2. Google AdSense H5 Games Ads
  if (adMode === 'live' && typeof window.adBreak === 'function') {
    return new Promise((resolve) => {
      let rewarded = false;
      window.adBreak({
        type: 'reward',
        name: placementId,
        beforeReward: (showAdFn) => showAdFn(),
        adDismissed: () => resolve(rewarded),
        adViewed: () => {
          rewarded = true;
          resolve(true);
        },
        adBreakDone: () => resolve(rewarded),
      });
    });
  }

  if (adMode === 'live') {
    return false;
  }

  // 3. Simulated Demo Ad Card (3 seconds with skip-prevention timer)
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'ad-overlay';
    backdrop.innerHTML = `
      <div class="ad-card">
        <div class="ad-top-bar">
          <span class="ad-pill">REWARDED AD PREVIEW</span>
          <span class="ad-placement">${placementId}</span>
        </div>
        <div class="ad-stage">
          <div class="ad-icon">▶</div>
          <div class="ad-title">Demo Sponsor Video</div>
          <div class="ad-sub">Connect AdMob or AdSense H5 Games Ads to monetize this exact slot!</div>
          <div class="ad-reward-chip">Reward: ${rewardLabel}</div>
        </div>
        <div class="ad-progress"><div class="ad-progress-fill" id="ad-bar-fill"></div></div>
        <div class="ad-foot">
          <span id="ad-countdown">Reward unlocks in 3s…</span>
          <button type="button" class="btn btn-sm btn-ghost" id="ad-cancel-btn">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    let done = false;
    const cancelBtn = backdrop.querySelector('#ad-cancel-btn');
    const fill = backdrop.querySelector('#ad-bar-fill');
    const cd = backdrop.querySelector('#ad-countdown');

    const start = performance.now();
    const duration = 2600;
    const raf = () => {
      if (done) return;
      const pct = Math.min(1, (performance.now() - start) / duration);
      fill.style.width = `${pct * 100}%`;
      const left = Math.max(0, Math.ceil((duration * (1 - pct)) / 1000));
      cd.textContent = pct >= 1 ? 'Reward unlocked!' : `Reward unlocks in ${left}s…`;
      if (pct >= 1) {
        done = true;
        setTimeout(() => {
          backdrop.remove();
          resolve(true);
        }, 280);
        return;
      }
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);

    cancelBtn.addEventListener('click', () => {
      done = true;
      backdrop.remove();
      resolve(false);
    });
  });
}
