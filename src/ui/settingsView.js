import { sfx } from '../game/audio.js';
import { createInitialSave, exportSaveJson } from '../game/storage.js';
import { h, openModal, showToast } from './helpers.js';

export function renderSettingsView(container, app) {
  const { save } = app;
  const lang = save.settings.lang;

  const langBtn = h('button', {
    type: 'button',
    className: 'btn btn-sm btn-amber',
    textContent: lang === 'hi' ? 'हिन्दी → English' : 'English → हिन्दी',
    onClick: () => {
      save.settings.lang = lang === 'hi' ? 'en' : 'hi';
      localStorage.setItem('scrapbot_lang', save.settings.lang);
      sfx.click();
      app.persist();
      app.refreshHeader();
      app.rerender();
    },
  });

  const muteBtn = h('button', {
    type: 'button',
    className: `btn btn-sm ${save.settings.muted ? '' : 'btn-mint'}`,
    textContent: save.settings.muted ? (lang === 'hi' ? 'म्यूट (बंद)' : 'Muted') : lang === 'hi' ? 'चालू (ON)' : 'Sound ON',
    onClick: () => {
      save.settings.muted = !save.settings.muted;
      sfx.setMuted(save.settings.muted);
      if (!save.settings.muted) {
        sfx.unlock();
        sfx.click();
      }
      app.persist();
      app.refreshHeader();
      app.rerender();
    },
  });

  const ctrlBtn = h('button', {
    type: 'button',
    className: 'btn btn-sm',
    textContent: save.settings.controlMode === 'manual' ? (lang === 'hi' ? 'मैनुअल' : 'Manual') : lang === 'hi' ? 'ऑटो-पायलट' : 'Auto-Pilot',
    onClick: () => {
      save.settings.controlMode = save.settings.controlMode === 'manual' ? 'auto' : 'manual';
      sfx.click();
      app.persist();
      app.rerender();
    },
  });

  const adModeBtn = h('button', {
    type: 'button',
    className: `btn btn-sm ${save.settings.adMode === 'live' ? 'btn-mint' : 'btn-amber'}`,
    textContent: save.settings.adMode === 'live' ? 'Live SDK' : 'Demo (Offline)',
    onClick: () => {
      save.settings.adMode = save.settings.adMode === 'live' ? 'demo' : 'live';
      sfx.click();
      app.persist();
      app.rerender();
      showToast(`Ad Mode switched to ${save.settings.adMode}`, 'info');
    },
  });

  const importInput = h('input', {
    type: 'file',
    accept: 'application/json',
    style: { display: 'none' },
    onChange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed.inventory) || !Array.isArray(parsed.presets)) {
          throw new Error('Invalid save file');
        }
        Object.assign(save, createInitialSave(), parsed, {
          settings: { ...createInitialSave().settings, ...(parsed.settings || {}) },
        });
        app.persist();
        app.refreshHeader();
        app.rerender();
        showToast(lang === 'hi' ? 'सेव फ़ाइल लोड हो गई!' : 'Save imported!', 'ok');
      } catch {
        showToast(lang === 'hi' ? 'गलत सेव फ़ाइल' : 'Invalid JSON save file', 'err');
      }
    },
  });

  container.appendChild(
    h('div', { className: 'settings-grid' }, [
      h('div', { className: 'panel' }, [
        h('h3', { className: 'section-title', style: { marginBottom: '8px' }, textContent: lang === 'hi' ? 'गेम सेटिंग्स' : 'Game Preferences' }),
        h('div', { className: 'setting-row' }, [
          h('div', {}, [
            h('div', { className: 'label', textContent: lang === 'hi' ? 'भाषा' : 'Language' }),
            h('div', { className: 'sub', textContent: 'English / हिन्दी' }),
          ]),
          langBtn,
        ]),
        h('div', { className: 'setting-row' }, [
          h('div', {}, [
            h('div', { className: 'label', textContent: lang === 'hi' ? 'साउंड इफ़ेक्ट्स' : 'Sound Effects' }),
            h('div', { className: 'sub', textContent: lang === 'hi' ? '0 KB Web Audio सिंथ' : 'Zero-byte Web Audio synthesis' }),
          ]),
          muteBtn,
        ]),
        h('div', { className: 'setting-row' }, [
          h('div', {}, [
            h('div', { className: 'label', textContent: lang === 'hi' ? 'डिफ़ॉल्ट कंट्रोल' : 'Default Control' }),
            h('div', { className: 'sub', textContent: lang === 'hi' ? 'लड़ाई में भी बदल सकते हैं' : 'Can also toggle mid-battle' }),
          ]),
          ctrlBtn,
        ]),
        h('div', { className: 'setting-row' }, [
          h('div', {}, [
            h('div', { className: 'label', textContent: lang === 'hi' ? 'रिवॉर्डेड एड मोड' : 'Rewarded Ad Mode' }),
            h('div', { className: 'sub', textContent: lang === 'hi' ? 'ऑफ़लाइन टेस्ट के लिए Demo रखें' : 'Use Demo offline, Live for real SDK' }),
          ]),
          adModeBtn,
        ]),
      ]),
      h('div', { className: 'panel' }, [
        h('h3', { className: 'section-title', style: { marginBottom: '8px' }, textContent: lang === 'hi' ? 'लोकल सेव डेटा' : 'Save Data & Backup' }),
        h('p', {
          className: 'muted',
          textContent:
            lang === 'hi'
              ? 'आपका पूरा प्रोग्रेस सीधे इसी मोबाइल/कंप्यूटर में सेव होता है — कोई अकाउंट या इंटरनेट ज़रूरी नहीं।'
              : 'All bots, parts, coins, and custom arenas are stored offline on this device.',
        }),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' } }, [
          h('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: lang === 'hi' ? 'बैकअप डाउनलोड (.json)' : 'Export Save JSON',
            onClick: () => exportSaveJson(save),
          }),
          h('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: lang === 'hi' ? 'बैकअप लोड करें' : 'Import Save JSON',
            onClick: () => importInput.click(),
          }),
          importInput,
          h('button', {
            type: 'button',
            className: 'btn btn-sm btn-danger',
            textContent: lang === 'hi' ? 'प्रोग्रेस रीसेट' : 'Reset Progress',
            onClick: () => {
              openModal({
                title: lang === 'hi' ? 'प्रोग्रेस रीसेट करें?' : 'Reset All Progress?',
                body: h('p', { className: 'muted', textContent: lang === 'hi' ? 'सभी बॉट, कॉइन्स, और कस्टम अरीना शुरुआती स्तर पर आ जाएंगे।' : 'All coins, parts, beaten bots, and custom arenas will reset.' }),
                actions: [
                  { label: lang === 'hi' ? 'रद्द करें' : 'Cancel', className: 'btn-ghost', onClick: (close) => close() },
                  {
                    label: lang === 'hi' ? 'हाँ, रीसेट करें' : 'Reset Everything',
                    className: 'btn-danger',
                    onClick: (close) => {
                      close();
                      const fresh = createInitialSave();
                      Object.keys(save).forEach((k) => delete save[k]);
                      Object.assign(save, fresh);
                      app.persist();
                      app.refreshHeader();
                      app.navigate('hangar');
                      showToast('Progress reset', 'info');
                    },
                  },
                ],
              });
            },
          }),
        ]),
        h('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--line-subtle)' } }, [
          h('div', { className: 'label', style: { fontWeight: 700, fontSize: '12.5px', marginBottom: '4px' }, textContent: 'Ad Integration Hook' }),
          h('div', { className: 'muted', style: { fontSize: '12px' } }, [
            'Edit ',
            h('span', { className: 'code-inline', textContent: 'src/game/ads.js' }),
            ' to plug in CrazyGames, GameDistribution, Monetag, or Android AdMob (Capacitor) into all 4 slots: ',
            h('span', { className: 'code-inline', textContent: 'double_coins' }),
            ', ',
            h('span', { className: 'code-inline', textContent: 'revive_bot' }),
            ', ',
            h('span', { className: 'code-inline', textContent: 'free_crate' }),
            ', ',
            h('span', { className: 'code-inline', textContent: 'skip_timer' }),
            '.',
          ]),
        ]),
      ]),
    ])
  );
}
