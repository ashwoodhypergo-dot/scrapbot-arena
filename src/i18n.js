const DICT = {
  en: {
    tabHangar: 'Hangar',
    tabWorkshop: 'Build Bot',
    tabArena: 'Arena Maker',
    tabLeagues: 'Leagues',
    tabSettings: 'Settings',
    fight: 'FIGHT!',
    quickFight: 'Quick Fight',
    testBot: 'Test Bot',
    freeAdCrate: 'Free Crate (Ad)',
    openCrate: 'Open Crate',
    skipAd: 'Open Now (Ad)',
    offlineBadge: '100% Offline',
  },
  hi: {
    tabHangar: 'हैंगर',
    tabWorkshop: 'बॉट बनाओ',
    tabArena: 'अरीना बनाओ',
    tabLeagues: 'लीग्स (32)',
    tabSettings: 'सेटिंग्स',
    fight: 'लड़ाई शुरू!',
    quickFight: 'क्विक फाइट',
    testBot: 'टेस्ट बॉट',
    freeAdCrate: 'मुफ़्त क्रेट (एड)',
    openCrate: 'क्रेट खोलें',
    skipAd: 'तुरंत खोलें (एड)',
    offlineBadge: '100% ऑफ़लाइन',
  },
};

export function tx(lang, key) {
  return DICT[lang]?.[key] ?? DICT.en[key] ?? key;
}
