import { MAX_PART_LEVEL, PART_CATALOG, createInventoryPart } from '../game/parts.js';
import { CAMPAIGN_BOTS } from '../game/bots.js';
import { sfx } from '../game/audio.js';
import { h, openModal, showToast } from './helpers.js';

const ADMIN_SALT = 'scrapbot-admin-v1';
const ADMIN_HASH_HEX = '1b355053aeb8fd6c3c49f9455766e879d0876954b0b18174b29549b5f3a0bb08';
const SESSION_KEY = 'scrapbot_admin_unlocked';

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function verifyAdminPassword(input) {
  if (!crypto?.subtle) return false;
  const candidate = await sha256Hex(`${ADMIN_SALT}:${input}`);
  return candidate === ADMIN_HASH_HEX;
}

function isUnlocked() {
  return sessionStorage.getItem(SESSION_KEY) === '1';
}

function renderAdminConsole(app) {
  const { save } = app;
  const lang = save.settings.lang;

  const statusText = h('span', {
    className: 'mono',
    style: { color: save.adminUnlimited ? 'var(--mint)' : 'var(--text-secondary)', fontSize: '12px' },
    textContent: save.adminUnlimited
      ? lang === 'hi'
        ? 'चालू (∞ अनलिमिटेड)'
        : 'ON (∞ Unlimited)'
      : lang === 'hi'
        ? 'बंद'
        : 'OFF',
  });

  const syncAll = () => {
    app.persist();
    app.refreshHeader();
    app.rerender();
  };

  const toggleBtn = h('button', {
    type: 'button',
    className: `btn btn-sm ${save.adminUnlimited ? 'btn-mint' : 'btn-amber'}`,
    textContent: save.adminUnlimited ? (lang === 'hi' ? 'बंद करें' : 'Turn OFF') : lang === 'hi' ? 'चालू करें' : 'Turn ON',
    onClick: () => {
      sfx.coin();
      save.adminUnlimited = !save.adminUnlimited;
      if (save.adminUnlimited) {
        save.coins = Math.max(save.coins, 999999);
        save.gems = Math.max(save.gems, 999999);
      }
      statusText.textContent = save.adminUnlimited ? (lang === 'hi' ? 'चालू (∞ अनलिमिटेड)' : 'ON (∞ Unlimited)') : lang === 'hi' ? 'बंद' : 'OFF';
      statusText.style.color = save.adminUnlimited ? 'var(--mint)' : 'var(--text-secondary)';
      toggleBtn.className = `btn btn-sm ${save.adminUnlimited ? 'btn-mint' : 'btn-amber'}`;
      toggleBtn.textContent = save.adminUnlimited ? (lang === 'hi' ? 'बंद करें' : 'Turn OFF') : lang === 'hi' ? 'चालू करें' : 'Turn ON';
      syncAll();
      showToast(save.adminUnlimited ? 'Unlimited Mode enabled!' : 'Unlimited Mode disabled', 'ok');
    },
  });

  const body = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
    h('div', { className: 'admin-row' }, [
      h('div', {}, [
        h('div', { style: { fontWeight: 700, fontSize: '13.5px' }, textContent: lang === 'hi' ? 'अनलिमिटेड रिसोर्स मोड' : 'Unlimited Resources Mode' }),
        h('div', { className: 'muted', style: { fontSize: '11.5px' }, textContent: lang === 'hi' ? 'कॉइन्स और जेम्स हमेशा 999,999+ रहेंगे' : 'Keeps Coins & Gems permanently topped at 999,999+' }),
      ]),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [statusText, toggleBtn]),
    ]),
    h('div', { className: 'admin-grid' }, [
      h('button', {
        type: 'button',
        className: 'btn btn-amber',
        textContent: '+50,000 Coins',
        onClick: () => {
          save.coins += 50000;
          sfx.coin();
          syncAll();
          showToast('+50,000 Coins added!', 'ok');
        },
      }),
      h('button', {
        type: 'button',
        className: 'btn btn-amber',
        textContent: '+1,000 Gems',
        onClick: () => {
          save.gems += 1000;
          sfx.coin();
          syncAll();
          showToast('+1,000 Gems added!', 'ok');
        },
      }),
      h('button', {
        type: 'button',
        className: 'btn btn-mint',
        textContent: lang === 'hi' ? '4 रेडी बॉस क्रेट्स' : 'Fill 4 Ready Boss Crates',
        onClick: () => {
          const now = Date.now() - 1000;
          save.crates = [0, 1, 2, 3].map((i) => ({
            id: `adm-${now}-${i}`,
            tier: 'boss',
            waitSec: 0,
            unlockAt: now,
          }));
          save.freeAdCrateCooldownAt = 0;
          sfx.crate();
          syncAll();
          showToast('4 Boss Crates ready in Hangar!', 'ok');
        },
      }),
      h('button', {
        type: 'button',
        className: 'btn btn-mint',
        textContent: lang === 'hi' ? 'सभी पार्ट्स अनलॉक (Lv.5)' : 'Unlock All Parts (Lv.5)',
        onClick: () => {
          let added = 0;
          for (const partId of Object.keys(PART_CATALOG)) {
            const exists = save.inventory.some((p) => p.partId === partId && p.rarity === 'boss' && p.level === MAX_PART_LEVEL);
            if (!exists) {
              save.inventory.push(createInventoryPart(partId, 'boss', MAX_PART_LEVEL));
              added += 1;
            }
          }
          sfx.crate();
          syncAll();
          showToast(added > 0 ? `Added ${added} Boss-Tech Lv.5 parts!` : 'All Boss-Tech Lv.5 parts already owned', 'ok');
        },
      }),
      h('button', {
        type: 'button',
        className: 'btn',
        textContent: lang === 'hi' ? 'सभी 32 बॉट्स अनलॉक' : 'Mark All 32 Bots Won',
        onClick: () => {
          save.beatenBots = CAMPAIGN_BOTS.map((b) => b.id);
          sfx.win();
          syncAll();
          showToast('All 32 League bots marked defeated!', 'ok');
        },
      }),
      h('button', {
        type: 'button',
        className: 'btn btn-ghost',
        textContent: lang === 'hi' ? 'एड कूलडाउन हटाएँ' : 'Clear Free-Ad Cooldown',
        onClick: () => {
          save.freeAdCrateCooldownAt = 0;
          sfx.click();
          syncAll();
          showToast('Free-Ad Crate cooldown cleared', 'info');
        },
      }),
      h('button', {
        type: 'button',
        className: 'btn btn-danger',
        style: { gridColumn: '1 / -1' },
        textContent: lang === 'hi' ? 'लीग प्रोग्रेस रीसेट (0/32)' : 'Reset Campaign Progress (0/32)',
        onClick: () => {
          save.beatenBots = [];
          sfx.click();
          syncAll();
          showToast('Campaign bots reset to 0/32', 'info');
        },
      }),
    ]),
  ]);

  openModal({
    title: lang === 'hi' ? 'एडमिन पैनल' : 'Admin Panel',
    body,
    actions: [
      {
        label: lang === 'hi' ? 'लॉक करें' : 'Lock',
        className: 'btn-ghost',
        onClick: (close) => {
          sessionStorage.removeItem(SESSION_KEY);
          close();
          showToast('Admin Panel locked', 'info');
        },
      },
      {
        label: lang === 'hi' ? 'बंद करें' : 'Done',
        className: 'btn-primary',
        onClick: (close) => close(),
      },
    ],
  });
}

export function openAdminFlow(app) {
  sfx.click();
  if (isUnlocked()) {
    renderAdminConsole(app);
    return;
  }

  const lang = app.save.settings.lang;
  const pwdInput = h('input', {
    type: 'password',
    className: 'text-input',
    placeholder: lang === 'hi' ? 'पासवर्ड डालें…' : 'Enter admin password…',
    autocomplete: 'off',
  });
  const errEl = h('div', {
    className: 'muted',
    style: { color: 'var(--danger)', fontSize: '12px', minHeight: '16px', marginTop: '6px' },
  });

  let closeModal = null;
  const submit = async () => {
    const ok = await verifyAdminPassword(pwdInput.value);
    if (!ok) {
      errEl.textContent = lang === 'hi' ? 'गलत पासवर्ड!' : 'Incorrect password.';
      pwdInput.value = '';
      pwdInput.focus();
      sfx.lose();
      return;
    }
    sessionStorage.setItem(SESSION_KEY, '1');
    sfx.win();
    if (closeModal) closeModal();
    renderAdminConsole(app);
  };

  pwdInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  });

  const body = h('div', {}, [
    h('p', {
      className: 'muted',
      style: { marginTop: 0 },
      textContent:
        lang === 'hi'
          ? 'अनलिमिटेड कॉइन्स, जेम्स, क्रेट्स और सभी पार्ट्स खोलने के लिए एडमिन पासवर्ड डालें।'
          : 'Enter the admin password to unlock unlimited coins, gems, crates, and all Bot parts.',
    }),
    pwdInput,
    errEl,
  ]);

  closeModal = openModal({
    title: lang === 'hi' ? 'एडमिन लॉक' : 'Admin Access',
    body,
    actions: [
      { label: lang === 'hi' ? 'रद्द करें' : 'Cancel', className: 'btn-ghost', onClick: (close) => close() },
      { label: lang === 'hi' ? 'अनलॉक' : 'Unlock', className: 'btn-amber', onClick: () => submit() },
    ],
  });

  setTimeout(() => pwdInput.focus(), 40);
}
