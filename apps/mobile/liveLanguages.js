// Language metadata table with proper country flags and native scripts
const LANGUAGE_META = {
  'ar-EG': { flag: '🇪🇬', native: 'العربية' },
  'de-DE': { flag: '🇩🇪', native: 'Deutsch' },
  'en-US': { flag: '🇺🇸', native: 'English (US)' },
  'es-US': { flag: '🇪🇸', native: 'Español' },
  'fr-FR': { flag: '🇫🇷', native: 'Français' },
  'hi-IN': { flag: '🇮🇳', native: 'हिन्दी' },
  'id-ID': { flag: '🇮🇩', native: 'Bahasa Indonesia' },
  'it-IT': { flag: '🇮🇹', native: 'Italiano' },
  'ja-JP': { flag: '🇯🇵', native: '日本語' },
  'ko-KR': { flag: '🇰🇷', native: '한국어' },
  'pt-BR': { flag: '🇧🇷', native: 'Português' },
  'ru-RU': { flag: '🇷🇺', native: 'Русский' },
  'nl-NL': { flag: '🇳🇱', native: 'Nederlands' },
  'pl-PL': { flag: '🇵🇱', native: 'Polski' },
  'th-TH': { flag: '🇹🇭', native: 'ไทย' },
  'tr-TR': { flag: '🇹🇷', native: 'Türkçe' },
  'vi-VN': { flag: '🇻🇳', native: 'Tiếng Việt' },
  'ro-RO': { flag: '🇷🇴', native: 'Română' },
  'uk-UA': { flag: '🇺🇦', native: 'Українська' },
  'bn-BD': { flag: '🇧🇩', native: 'বাংলা' },
  'en-IN': { flag: '🇮🇳', native: 'English (India)' },
  'mr-IN': { flag: '🇮🇳', native: 'मराठी' },
  'ta-IN': { flag: '🇮🇳', native: 'தமிழ்' },
  'te-IN': { flag: '🇮🇳', native: 'తెలుగు' },
  'af': { flag: '🇿🇦', native: 'Afrikaans' },
  'fil': { flag: '🇵🇭', native: 'Tagalog' },
  'sq': { flag: '🇦🇱', native: 'Shqip' },
  'fi': { flag: '🇫🇮', native: 'Suomi' },
  'am': { flag: '🇪🇹', native: 'አማርኛ' },
  'gl': { flag: '🇪🇸', native: 'Galego' },
  'hy': { flag: '🇦🇲', native: 'Հայերեն' },
  'ka': { flag: '🇬🇪', native: 'ქართული' },
  'az': { flag: '🇦🇿', native: 'Azərbaycan' },
  'el': { flag: '🇬🇷', native: 'Ελληνικά' },
  'eu': { flag: '🇪🇸', native: 'Euskara' },
  'gu': { flag: '🇮🇳', native: 'ગુજરાતી' },
  'be': { flag: '🇧🇾', native: 'Беларуская' },
  'ht': { flag: '🇭🇹', native: 'Kreyòl ayisyen' },
  'bg': { flag: '🇧🇬', native: 'Български' },
  'he': { flag: '🇮🇱', native: 'עברית' },
  'my': { flag: '🇲🇲', native: 'မြန်မာစာ' },
  'hu': { flag: '🇭🇺', native: 'Magyar' },
  'ca': { flag: '🇪🇸', native: 'Català' },
  'is': { flag: '🇮🇸', native: 'Íslenska' },
  'ceb': { flag: '🇵🇭', native: 'Cebuano' },
  'jv': { flag: '🇮🇩', native: 'Basa Jawa' },
  'cmn': { flag: '🇨🇳', native: '中文' },
  'kn': { flag: '🇮🇳', native: 'ಕನ್ನಡ' },
  'hr': { flag: '🇭🇷', native: 'Hrvatski' },
  'kok': { flag: '🇮🇳', native: 'कोंकणी' },
  'cs': { flag: '🇨🇿', native: 'Čeština' },
  'lo': { flag: '🇱🇦', native: 'ພາສາລາວ' },
  'da': { flag: '🇩🇰', native: 'Dansk' },
  'la': { flag: '🇻🇦', native: 'Latina' },
  'et': { flag: '🇪🇪', native: 'Eesti' },
  'lv': { flag: '🇱🇻', native: 'Latviešu' },
  'lt': { flag: '🇱🇹', native: 'Lietuvių' },
  'lb': { flag: '🇱🇺', native: 'Lëtzebuergesch' },
  'mk': { flag: '🇲🇰', native: 'Македонски' },
  'mai': { flag: '🇮🇳', native: 'मैथिली' },
  'mg': { flag: '🇲🇬', native: 'Malagasy' },
  'ms': { flag: '🇲🇾', native: 'Bahasa Melayu' },
  'ml': { flag: '🇮🇳', native: 'മലയാളം' },
  'mn': { flag: '🇲🇳', native: 'Монгол' },
  'ne': { flag: '🇳🇵', native: 'नेपाली' },
  'nb': { flag: '🇳🇴', native: 'Norsk Bokmål' },
  'nn': { flag: '🇳🇴', native: 'Norsk Nynorsk' },
  'or': { flag: '🇮🇳', native: 'ଓଡ଼ିଆ' },
  'ps': { flag: '🇦🇫', native: 'پښتو' },
  'fa': { flag: '🇮🇷', native: 'فارسی' },
  'pa': { flag: '🇮🇳', native: 'ਪੰਜਾਬੀ' },
  'sr': { flag: '🇷🇸', native: 'Српски' },
  'sd': { flag: '🇵🇰', native: 'سنڌي' },
  'si': { flag: '🇱🇰', native: 'සිංහල' },
  'sk': { flag: '🇸🇰', native: 'Slovenčina' },
  'sl': { flag: '🇸🇮', native: 'Slovenščina' },
  'sw': { flag: '🇰🇪', native: 'Kiswahili' },
  'sv': { flag: '🇸🇪', native: 'Svenska' },
  'ur': { flag: '🇵🇰', native: 'اردو' },
};

// Firebase Live API language table for 3.x audio models. BCP-47 names variants explicitly.
const entries = [
  ['ar-EG','Arabic (Egypt)'],['de-DE','German'],['en-US','English (US)'],['es-US','Spanish (US)'],
  ['fr-FR','French'],['hi-IN','Hindi'],['id-ID','Indonesian'],['it-IT','Italian'],
  ['ja-JP','Japanese'],['ko-KR','Korean'],['pt-BR','Portuguese (Brazil)'],['ru-RU','Russian'],
  ['nl-NL','Dutch'],['pl-PL','Polish'],['th-TH','Thai'],['tr-TR','Turkish'],
  ['vi-VN','Vietnamese'],['ro-RO','Romanian'],['uk-UA','Ukrainian'],['bn-BD','Bengali'],
  ['en-IN','English (India)'],['mr-IN','Marathi'],['ta-IN','Tamil'],['te-IN','Telugu'],
  ['af','Afrikaans'],['fil','Filipino (Tagalog)'],['sq','Albanian'],['fi','Finnish'],['am','Amharic'],['gl','Galician'],
  ['hy','Armenian'],['ka','Georgian'],['az','Azerbaijani'],['el','Greek'],['eu','Basque'],['gu','Gujarati'],
  ['be','Belarusian'],['ht','Haitian Creole'],['bg','Bulgarian'],['he','Hebrew'],['my','Burmese'],['hu','Hungarian'],
  ['ca','Catalan'],['is','Icelandic'],['ceb','Cebuano'],['jv','Javanese'],['cmn','Mandarin Chinese'],['kn','Kannada'],
  ['hr','Croatian'],['kok','Konkani'],['cs','Czech'],['lo','Lao'],['da','Danish'],['la','Latin'],
  ['et','Estonian'],['lv','Latvian'],['lt','Lithuanian'],['lb','Luxembourgish'],['mk','Macedonian'],['mai','Maithili'],
  ['mg','Malagasy'],['ms','Malay'],['ml','Malayalam'],['mn','Mongolian'],['ne','Nepali'],['nb','Norwegian Bokmål'],
  ['nn','Norwegian Nynorsk'],['or','Odia'],['ps','Pashto'],['fa','Persian'],['pa','Punjabi'],['sr','Serbian'],
  ['sd','Sindhi'],['si','Sinhala'],['sk','Slovak'],['sl','Slovenian'],['sw','Swahili'],['sv','Swedish'],['ur','Urdu'],
];

export const LIVE_LANGUAGES = entries.map(([code, name]) => {
  const meta = LANGUAGE_META[code] || {};

  return {
    code,
    name,
    flag: meta.flag || '🌐',
    native: meta.native || name,
  };
});

export function liveLanguage(lang) {
  if (!lang) return LIVE_LANGUAGES[2]; // Default English (US)
  const code = typeof lang === 'string' ? lang : (lang.code || '');
  const list = LIVE_LANGUAGES || [];
  return (
    list.find(l => l.code === code) ||
    list.find(l => l.code.split('-')[0] === (code === 'zh' ? 'cmn' : code.split('-')[0])) ||
    (typeof lang === 'object' && lang.name ? list.find(l => l.name.toLowerCase() === lang.name.toLowerCase()) : null) ||
    list[2]
  );
}
