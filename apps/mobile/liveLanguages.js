import { POPULAR_LANGUAGES } from './ProfileSetup';

// Firebase Live API language table for 3.x audio models. BCP-47 names variants explicitly.
const entries = [
  ['ar-EG','Egyptian Arabic'],['de-DE','German'],['en-US','English (US)'],['es-US','Spanish (US)'],
  ['fr-FR','French'],['hi-IN','Hindi'],['id-ID','Indonesian'],['it-IT','Italian'],
  ['ja-JP','Japanese'],['ko-KR','Korean'],['pt-BR','Portuguese (Brazil)'],['ru-RU','Russian'],
  ['nl-NL','Dutch'],['pl-PL','Polish'],['th-TH','Thai'],['tr-TR','Turkish'],
  ['vi-VN','Vietnamese'],['ro-RO','Romanian'],['uk-UA','Ukrainian'],['bn-BD','Bengali'],
  ['en-IN','English (India)'],['mr-IN','Marathi'],['ta-IN','Tamil'],['te-IN','Telugu'],
  ['af','Afrikaans'],['fil','Filipino'],['sq','Albanian'],['fi','Finnish'],['am','Amharic'],['gl','Galician'],
  ['hy','Armenian'],['ka','Georgian'],['az','Azerbaijani'],['el','Greek'],['eu','Basque'],['gu','Gujarati'],
  ['be','Belarusian'],['ht','Haitian Creole'],['bg','Bulgarian'],['he','Hebrew'],['my','Burmese'],['hu','Hungarian'],
  ['ca','Catalan'],['is','Icelandic'],['ceb','Cebuano'],['jv','Javanese'],['cmn','Mandarin Chinese'],['kn','Kannada'],
  ['hr','Croatian'],['kok','Konkani'],['cs','Czech'],['lo','Lao'],['da','Danish'],['la','Latin'],
  ['et','Estonian'],['lv','Latvian'],['lt','Lithuanian'],['lb','Luxembourgish'],['mk','Macedonian'],['mai','Maithili'],
  ['mg','Malagasy'],['ms','Malay'],['ml','Malayalam'],['mn','Mongolian'],['ne','Nepali'],['nb','Norwegian Bokmål'],
  ['nn','Norwegian Nynorsk'],['or','Odia'],['ps','Pashto'],['fa','Persian'],['pa','Punjabi'],['sr','Serbian'],
  ['sd','Sindhi'],['si','Sinhala'],['sk','Slovak'],['sl','Slovenian'],['sw','Swahili'],['sv','Swedish'],['ur','Urdu'],
];
export const LIVE_LANGUAGES = entries.map(([code,name]) => {
  const base = code.split('-')[0];
  const old = POPULAR_LANGUAGES.find(l => l.code === (base === 'cmn' ? 'zh' : base));
  return {code,name,flag:code === 'en-IN' ? '🇮🇳' : old?.flag || '🌐',native:old?.native};
});
export function liveLanguage(lang) {
  return LIVE_LANGUAGES.find(l => l.code === lang.code) ||
    LIVE_LANGUAGES.find(l => l.code.split('-')[0] === (lang.code === 'zh' ? 'cmn' : lang.code)) || LIVE_LANGUAGES[2];
}
