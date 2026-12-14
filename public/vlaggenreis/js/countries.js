// Landenlijst en vlagpaden — overgenomen uit de vorige flags.astro (logica ongewijzigd).
// Vlaggen staan in public/flag-images/{Continent}/SVG/{Landnaam}.svg

export const FLAGS_PATH = '/flag-images/';
export const FLAGS_FORMAT = 'SVG';    // Map-naam: 'JPG', 'PNG', of 'SVG'
export const FLAGS_EXT = '.svg';      // Bestand-extensie: '.jpg', '.png', of '.svg'

// Zuid-Amerika opsplitsen van Noord-Amerika voor de folder-structuur
export const SOUTH_AMERICA_CODES = new Set([
  'br','ar','cl','co','pe','ve','uy','ec','bo','py','gy','sr'
]);

// Landen die filter=Europa hebben maar in de Asia continent-folder zitten
export const CONTINENT_OVERRIDES = {
  'cy': 'Asia',   // Cyprus zit geografisch in Azië
  'tr': 'Asia',   // Turkije zit geografisch in Azië
};

// Bestandsnaam-overrides voor landen waarvan de bundel-naam afwijkt van de Engelse naam
export const FILENAME_OVERRIDES = {
  'cz': 'Czechia',              // ipv "Czech_Republic"
  'ru': 'Russian_Federation',   // ipv "Russia"
  'tr': 'Turkiye',              // ipv "Turkey"
  'ci': 'Cote_dIvoire',         // ipv "Ivory_Coast"
  'cv': 'Cabo_Verde',           // ipv "Cape_Verde"
};

// ============ COUNTRIES (197 landen — alle erkende + waarnemer + de facto) ============
export const COUNTRIES = [
  // ---- EUROPA (47) ----
  { code: 'be', region: 'europe', nl: 'België', en: 'Belgium' },
  { code: 'nl', region: 'europe', nl: 'Nederland', en: 'Netherlands' },
  { code: 'lu', region: 'europe', nl: 'Luxemburg', en: 'Luxembourg' },
  { code: 'fr', region: 'europe', nl: 'Frankrijk', en: 'France' },
  { code: 'de', region: 'europe', nl: 'Duitsland', en: 'Germany' },
  { code: 'es', region: 'europe', nl: 'Spanje', en: 'Spain' },
  { code: 'pt', region: 'europe', nl: 'Portugal', en: 'Portugal' },
  { code: 'it', region: 'europe', nl: 'Italië', en: 'Italy' },
  { code: 'gb', region: 'europe', nl: 'Verenigd Koninkrijk', en: 'United Kingdom' },
  { code: 'ie', region: 'europe', nl: 'Ierland', en: 'Ireland' },
  { code: 'ch', region: 'europe', nl: 'Zwitserland', en: 'Switzerland' },
  { code: 'at', region: 'europe', nl: 'Oostenrijk', en: 'Austria' },
  { code: 'dk', region: 'europe', nl: 'Denemarken', en: 'Denmark' },
  { code: 'se', region: 'europe', nl: 'Zweden', en: 'Sweden' },
  { code: 'no', region: 'europe', nl: 'Noorwegen', en: 'Norway' },
  { code: 'fi', region: 'europe', nl: 'Finland', en: 'Finland' },
  { code: 'is', region: 'europe', nl: 'IJsland', en: 'Iceland' },
  { code: 'pl', region: 'europe', nl: 'Polen', en: 'Poland' },
  { code: 'cz', region: 'europe', nl: 'Tsjechië', en: 'Czech Republic' },
  { code: 'sk', region: 'europe', nl: 'Slowakije', en: 'Slovakia' },
  { code: 'hu', region: 'europe', nl: 'Hongarije', en: 'Hungary' },
  { code: 'ro', region: 'europe', nl: 'Roemenië', en: 'Romania' },
  { code: 'bg', region: 'europe', nl: 'Bulgarije', en: 'Bulgaria' },
  { code: 'gr', region: 'europe', nl: 'Griekenland', en: 'Greece' },
  { code: 'hr', region: 'europe', nl: 'Kroatië', en: 'Croatia' },
  { code: 'rs', region: 'europe', nl: 'Servië', en: 'Serbia' },
  { code: 'si', region: 'europe', nl: 'Slovenië', en: 'Slovenia' },
  { code: 'ba', region: 'europe', nl: 'Bosnië en Herzegovina', en: 'Bosnia and Herzegovina' },
  { code: 'me', region: 'europe', nl: 'Montenegro', en: 'Montenegro' },
  { code: 'mk', region: 'europe', nl: 'Noord-Macedonië', en: 'North Macedonia' },
  { code: 'al', region: 'europe', nl: 'Albanië', en: 'Albania' },
  { code: 'xk', region: 'europe', nl: 'Kosovo', en: 'Kosovo' },
  { code: 'ua', region: 'europe', nl: 'Oekraïne', en: 'Ukraine' },
  { code: 'by', region: 'europe', nl: 'Wit-Rusland', en: 'Belarus' },
  { code: 'ru', region: 'europe', nl: 'Rusland', en: 'Russia' },
  { code: 'ee', region: 'europe', nl: 'Estland', en: 'Estonia' },
  { code: 'lv', region: 'europe', nl: 'Letland', en: 'Latvia' },
  { code: 'lt', region: 'europe', nl: 'Litouwen', en: 'Lithuania' },
  { code: 'md', region: 'europe', nl: 'Moldavië', en: 'Moldova' },
  { code: 'tr', region: 'europe', nl: 'Turkije', en: 'Turkey' },
  { code: 'cy', region: 'europe', nl: 'Cyprus', en: 'Cyprus' },
  { code: 'mt', region: 'europe', nl: 'Malta', en: 'Malta' },
  { code: 'ad', region: 'europe', nl: 'Andorra', en: 'Andorra' },
  { code: 'li', region: 'europe', nl: 'Liechtenstein', en: 'Liechtenstein' },
  { code: 'mc', region: 'europe', nl: 'Monaco', en: 'Monaco' },
  { code: 'sm', region: 'europe', nl: 'San Marino', en: 'San Marino' },
  { code: 'va', region: 'europe', nl: 'Vaticaanstad', en: 'Vatican City' },

  // ---- AMERIKA (35) ----
  { code: 'us', region: 'americas', nl: 'Verenigde Staten', en: 'United States' },
  { code: 'ca', region: 'americas', nl: 'Canada', en: 'Canada' },
  { code: 'mx', region: 'americas', nl: 'Mexico', en: 'Mexico' },
  { code: 'br', region: 'americas', nl: 'Brazilië', en: 'Brazil' },
  { code: 'ar', region: 'americas', nl: 'Argentinië', en: 'Argentina' },
  { code: 'cl', region: 'americas', nl: 'Chili', en: 'Chile' },
  { code: 'co', region: 'americas', nl: 'Colombia', en: 'Colombia' },
  { code: 'pe', region: 'americas', nl: 'Peru', en: 'Peru' },
  { code: 've', region: 'americas', nl: 'Venezuela', en: 'Venezuela' },
  { code: 'uy', region: 'americas', nl: 'Uruguay', en: 'Uruguay' },
  { code: 'ec', region: 'americas', nl: 'Ecuador', en: 'Ecuador' },
  { code: 'bo', region: 'americas', nl: 'Bolivia', en: 'Bolivia' },
  { code: 'py', region: 'americas', nl: 'Paraguay', en: 'Paraguay' },
  { code: 'gy', region: 'americas', nl: 'Guyana', en: 'Guyana' },
  { code: 'sr', region: 'americas', nl: 'Suriname', en: 'Suriname' },
  { code: 'cu', region: 'americas', nl: 'Cuba', en: 'Cuba' },
  { code: 'jm', region: 'americas', nl: 'Jamaica', en: 'Jamaica' },
  { code: 'ht', region: 'americas', nl: 'Haïti', en: 'Haiti' },
  { code: 'do', region: 'americas', nl: 'Dominicaanse Republiek', en: 'Dominican Republic' },
  { code: 'cr', region: 'americas', nl: 'Costa Rica', en: 'Costa Rica' },
  { code: 'pa', region: 'americas', nl: 'Panama', en: 'Panama' },
  { code: 'gt', region: 'americas', nl: 'Guatemala', en: 'Guatemala' },
  { code: 'hn', region: 'americas', nl: 'Honduras', en: 'Honduras' },
  { code: 'ni', region: 'americas', nl: 'Nicaragua', en: 'Nicaragua' },
  { code: 'sv', region: 'americas', nl: 'El Salvador', en: 'El Salvador' },
  { code: 'bz', region: 'americas', nl: 'Belize', en: 'Belize' },
  { code: 'bs', region: 'americas', nl: 'Bahama\'s', en: 'Bahamas' },
  { code: 'bb', region: 'americas', nl: 'Barbados', en: 'Barbados' },
  { code: 'ag', region: 'americas', nl: 'Antigua en Barbuda', en: 'Antigua and Barbuda' },
  { code: 'dm', region: 'americas', nl: 'Dominica', en: 'Dominica' },
  { code: 'gd', region: 'americas', nl: 'Grenada', en: 'Grenada' },
  { code: 'kn', region: 'americas', nl: 'Saint Kitts en Nevis', en: 'Saint Kitts and Nevis' },
  { code: 'lc', region: 'americas', nl: 'Saint Lucia', en: 'Saint Lucia' },
  { code: 'vc', region: 'americas', nl: 'Saint Vincent en de Grenadines', en: 'Saint Vincent and the Grenadines' },
  { code: 'tt', region: 'americas', nl: 'Trinidad en Tobago', en: 'Trinidad and Tobago' },

  // ---- AZIË (47) ----
  { code: 'jp', region: 'asia', nl: 'Japan', en: 'Japan' },
  { code: 'cn', region: 'asia', nl: 'China', en: 'China' },
  { code: 'tw', region: 'asia', nl: 'Taiwan', en: 'Taiwan' },
  { code: 'kr', region: 'asia', nl: 'Zuid-Korea', en: 'South Korea' },
  { code: 'kp', region: 'asia', nl: 'Noord-Korea', en: 'North Korea' },
  { code: 'in', region: 'asia', nl: 'India', en: 'India' },
  { code: 'pk', region: 'asia', nl: 'Pakistan', en: 'Pakistan' },
  { code: 'bd', region: 'asia', nl: 'Bangladesh', en: 'Bangladesh' },
  { code: 'bt', region: 'asia', nl: 'Bhutan', en: 'Bhutan' },
  { code: 'th', region: 'asia', nl: 'Thailand', en: 'Thailand' },
  { code: 'vn', region: 'asia', nl: 'Vietnam', en: 'Vietnam' },
  { code: 'id', region: 'asia', nl: 'Indonesië', en: 'Indonesia' },
  { code: 'ph', region: 'asia', nl: 'Filipijnen', en: 'Philippines' },
  { code: 'my', region: 'asia', nl: 'Maleisië', en: 'Malaysia' },
  { code: 'sg', region: 'asia', nl: 'Singapore', en: 'Singapore' },
  { code: 'bn', region: 'asia', nl: 'Brunei', en: 'Brunei' },
  { code: 'tl', region: 'asia', nl: 'Oost-Timor', en: 'Timor-Leste' },
  { code: 'np', region: 'asia', nl: 'Nepal', en: 'Nepal' },
  { code: 'lk', region: 'asia', nl: 'Sri Lanka', en: 'Sri Lanka' },
  { code: 'mv', region: 'asia', nl: 'Malediven', en: 'Maldives' },
  { code: 'mm', region: 'asia', nl: 'Myanmar', en: 'Myanmar' },
  { code: 'kh', region: 'asia', nl: 'Cambodja', en: 'Cambodia' },
  { code: 'la', region: 'asia', nl: 'Laos', en: 'Laos' },
  { code: 'ir', region: 'asia', nl: 'Iran', en: 'Iran' },
  { code: 'iq', region: 'asia', nl: 'Irak', en: 'Iraq' },
  { code: 'il', region: 'asia', nl: 'Israël', en: 'Israel' },
  { code: 'ps', region: 'asia', nl: 'Palestina', en: 'Palestine' },
  { code: 'sa', region: 'asia', nl: 'Saoedi-Arabië', en: 'Saudi Arabia' },
  { code: 'ae', region: 'asia', nl: 'Verenigde Arabische Emiraten', en: 'United Arab Emirates' },
  { code: 'qa', region: 'asia', nl: 'Qatar', en: 'Qatar' },
  { code: 'kw', region: 'asia', nl: 'Koeweit', en: 'Kuwait' },
  { code: 'bh', region: 'asia', nl: 'Bahrein', en: 'Bahrain' },
  { code: 'om', region: 'asia', nl: 'Oman', en: 'Oman' },
  { code: 'ye', region: 'asia', nl: 'Jemen', en: 'Yemen' },
  { code: 'lb', region: 'asia', nl: 'Libanon', en: 'Lebanon' },
  { code: 'jo', region: 'asia', nl: 'Jordanië', en: 'Jordan' },
  { code: 'sy', region: 'asia', nl: 'Syrië', en: 'Syria' },
  { code: 'af', region: 'asia', nl: 'Afghanistan', en: 'Afghanistan' },
  { code: 'mn', region: 'asia', nl: 'Mongolië', en: 'Mongolia' },
  { code: 'kz', region: 'asia', nl: 'Kazachstan', en: 'Kazakhstan' },
  { code: 'uz', region: 'asia', nl: 'Oezbekistan', en: 'Uzbekistan' },
  { code: 'tm', region: 'asia', nl: 'Turkmenistan', en: 'Turkmenistan' },
  { code: 'tj', region: 'asia', nl: 'Tadzjikistan', en: 'Tajikistan' },
  { code: 'kg', region: 'asia', nl: 'Kirgizië', en: 'Kyrgyzstan' },
  { code: 'ge', region: 'asia', nl: 'Georgië', en: 'Georgia' },
  { code: 'am', region: 'asia', nl: 'Armenië', en: 'Armenia' },
  { code: 'az', region: 'asia', nl: 'Azerbeidzjan', en: 'Azerbaijan' },

  // ---- AFRIKA (54) ----
  { code: 'eg', region: 'africa', nl: 'Egypte', en: 'Egypt' },
  { code: 'ma', region: 'africa', nl: 'Marokko', en: 'Morocco' },
  { code: 'dz', region: 'africa', nl: 'Algerije', en: 'Algeria' },
  { code: 'tn', region: 'africa', nl: 'Tunesië', en: 'Tunisia' },
  { code: 'ly', region: 'africa', nl: 'Libië', en: 'Libya' },
  { code: 'sd', region: 'africa', nl: 'Soedan', en: 'Sudan' },
  { code: 'ss', region: 'africa', nl: 'Zuid-Soedan', en: 'South Sudan' },
  { code: 'et', region: 'africa', nl: 'Ethiopië', en: 'Ethiopia' },
  { code: 'er', region: 'africa', nl: 'Eritrea', en: 'Eritrea' },
  { code: 'dj', region: 'africa', nl: 'Djibouti', en: 'Djibouti' },
  { code: 'so', region: 'africa', nl: 'Somalië', en: 'Somalia' },
  { code: 'ke', region: 'africa', nl: 'Kenia', en: 'Kenya' },
  { code: 'ug', region: 'africa', nl: 'Oeganda', en: 'Uganda' },
  { code: 'tz', region: 'africa', nl: 'Tanzania', en: 'Tanzania' },
  { code: 'rw', region: 'africa', nl: 'Rwanda', en: 'Rwanda' },
  { code: 'bi', region: 'africa', nl: 'Burundi', en: 'Burundi' },
  { code: 'ng', region: 'africa', nl: 'Nigeria', en: 'Nigeria' },
  { code: 'gh', region: 'africa', nl: 'Ghana', en: 'Ghana' },
  { code: 'sn', region: 'africa', nl: 'Senegal', en: 'Senegal' },
  { code: 'ci', region: 'africa', nl: 'Ivoorkust', en: 'Ivory Coast' },
  { code: 'ml', region: 'africa', nl: 'Mali', en: 'Mali' },
  { code: 'bf', region: 'africa', nl: 'Burkina Faso', en: 'Burkina Faso' },
  { code: 'ne', region: 'africa', nl: 'Niger', en: 'Niger' },
  { code: 'td', region: 'africa', nl: 'Tsjaad', en: 'Chad' },
  { code: 'mr', region: 'africa', nl: 'Mauritanië', en: 'Mauritania' },
  { code: 'cv', region: 'africa', nl: 'Kaapverdië', en: 'Cape Verde' },
  { code: 'gm', region: 'africa', nl: 'Gambia', en: 'Gambia' },
  { code: 'gn', region: 'africa', nl: 'Guinee', en: 'Guinea' },
  { code: 'gw', region: 'africa', nl: 'Guinee-Bissau', en: 'Guinea-Bissau' },
  { code: 'sl', region: 'africa', nl: 'Sierra Leone', en: 'Sierra Leone' },
  { code: 'lr', region: 'africa', nl: 'Liberia', en: 'Liberia' },
  { code: 'tg', region: 'africa', nl: 'Togo', en: 'Togo' },
  { code: 'bj', region: 'africa', nl: 'Benin', en: 'Benin' },
  { code: 'cm', region: 'africa', nl: 'Kameroen', en: 'Cameroon' },
  { code: 'cf', region: 'africa', nl: 'Centraal-Afrikaanse Republiek', en: 'Central African Republic' },
  { code: 'gq', region: 'africa', nl: 'Equatoriaal-Guinea', en: 'Equatorial Guinea' },
  { code: 'ga', region: 'africa', nl: 'Gabon', en: 'Gabon' },
  { code: 'cg', region: 'africa', nl: 'Republiek Congo', en: 'Republic of the Congo' },
  { code: 'cd', region: 'africa', nl: 'Democratische Republiek Congo', en: 'Democratic Republic of the Congo' },
  { code: 'ao', region: 'africa', nl: 'Angola', en: 'Angola' },
  { code: 'zm', region: 'africa', nl: 'Zambia', en: 'Zambia' },
  { code: 'mw', region: 'africa', nl: 'Malawi', en: 'Malawi' },
  { code: 'mz', region: 'africa', nl: 'Mozambique', en: 'Mozambique' },
  { code: 'zw', region: 'africa', nl: 'Zimbabwe', en: 'Zimbabwe' },
  { code: 'bw', region: 'africa', nl: 'Botswana', en: 'Botswana' },
  { code: 'na', region: 'africa', nl: 'Namibië', en: 'Namibia' },
  { code: 'za', region: 'africa', nl: 'Zuid-Afrika', en: 'South Africa' },
  { code: 'ls', region: 'africa', nl: 'Lesotho', en: 'Lesotho' },
  { code: 'sz', region: 'africa', nl: 'Eswatini', en: 'Eswatini' },
  { code: 'mg', region: 'africa', nl: 'Madagaskar', en: 'Madagascar' },
  { code: 'mu', region: 'africa', nl: 'Mauritius', en: 'Mauritius' },
  { code: 'sc', region: 'africa', nl: 'Seychellen', en: 'Seychelles' },
  { code: 'km', region: 'africa', nl: 'Comoren', en: 'Comoros' },
  { code: 'st', region: 'africa', nl: 'Sao Tomé en Principe', en: 'Sao Tome and Principe' },

  // ---- OCEANIË (14) ----
  { code: 'au', region: 'oceania', nl: 'Australië', en: 'Australia' },
  { code: 'nz', region: 'oceania', nl: 'Nieuw-Zeeland', en: 'New Zealand' },
  { code: 'pg', region: 'oceania', nl: 'Papoea-Nieuw-Guinea', en: 'Papua New Guinea' },
  { code: 'fj', region: 'oceania', nl: 'Fiji', en: 'Fiji' },
  { code: 'sb', region: 'oceania', nl: 'Salomonseilanden', en: 'Solomon Islands' },
  { code: 'vu', region: 'oceania', nl: 'Vanuatu', en: 'Vanuatu' },
  { code: 'ws', region: 'oceania', nl: 'Samoa', en: 'Samoa' },
  { code: 'to', region: 'oceania', nl: 'Tonga', en: 'Tonga' },
  { code: 'ki', region: 'oceania', nl: 'Kiribati', en: 'Kiribati' },
  { code: 'tv', region: 'oceania', nl: 'Tuvalu', en: 'Tuvalu' },
  { code: 'nr', region: 'oceania', nl: 'Nauru', en: 'Nauru' },
  { code: 'fm', region: 'oceania', nl: 'Micronesia', en: 'Micronesia' },
  { code: 'mh', region: 'oceania', nl: 'Marshalleilanden', en: 'Marshall Islands' },
  { code: 'pw', region: 'oceania', nl: 'Palau', en: 'Palau' },
];

export const byCode = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));

// ============ HELPERS (ongewijzigd) ============
export function normalize(s) {
  return (s || '').toString().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[-'.]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function getContinent(c) {
  if (CONTINENT_OVERRIDES[c.code]) return CONTINENT_OVERRIDES[c.code];
  // 5 filter-regio's mappen naar 6 continent-folders (americas → North/South)
  if (c.region === 'americas') {
    return SOUTH_AMERICA_CODES.has(c.code) ? 'South_America' : 'North_America';
  }
  return c.region.charAt(0).toUpperCase() + c.region.slice(1);
}
export function getFilename(c) {
  if (FILENAME_OVERRIDES[c.code]) return FILENAME_OVERRIDES[c.code];
  // Engelse naam → spaties én streepjes naar underscores, apostrof weg
  return c.en.replace(/[ \-]/g, '_').replace(/'/g, '');
}
export function flagUrl(c) {
  if (typeof c === 'string') {
    c = byCode[c];
    if (!c) return '';
  }
  return `${FLAGS_PATH}${getContinent(c)}/${FLAGS_FORMAT}/${getFilename(c)}${FLAGS_EXT}`;
}

// Kaartbeeld (6 i.p.v. 5 regio's): Amerika wordt Noord/Centraal + Zuid.
export function mapRegion(c) {
  if (c.region === 'americas') return SOUTH_AMERICA_CODES.has(c.code) ? 'southAmerica' : 'northAmerica';
  return c.region;
}

// Zoek een land op basis van wat de speler intypte (NL of EN naam).
export function findCountryByName(answer) {
  const n = normalize(answer);
  if (!n) return null;
  return COUNTRIES.find((c) => normalize(c.nl) === n || normalize(c.en) === n) || null;
}
