// UKHSA country recommendations, 31 July 2026. Exceptions precede country rules.
// The map and the current weather never enter this calculation.
const ukSource = 'https://www.gov.uk/government/publications/malaria-prevention-guidelines-for-travellers-from-the-uk-2026/country-recommendations';
const whoSource = 'https://www.who.int/teams/global-malaria-programme/elimination/countries-and-territories-certified-malaria-free-by-who';
const high = new Set('AO BJ BF BI CM CF TD KM CG CI CD DJ GQ GA GM GH GN GW LR MG MW ML MZ NE NG RW ST SN SL SB SO SS TG UG ZM'.split(' '));
const eliminated = new Set(('DZ CV LS MU SC BH EG JO KW LB LY MA QA TN AE AL AD AM AT AZ BY BE BA BG HR CY CZ DK EE FI FR RE GE DE GR HU IS IE IL IT KZ KG LV LT LU MT MC ME NL NO PL PT MD MK RO RU SM RS SK SI ES SE CH TJ TM UA GB UZ AG AR BS BB BZ CA CL CU DM SV GD JM PY KN LC VC SR TT US UY MV LK TL AU CN CK FJ JP KI MH FM MN NR NZ NU PW WS SG TO TV').split(' '));
const local = {
  KE: {'nairobi':'Very low'},
  TH: {'bangkok':'None listed','chiang mai':'None listed','chiang rai':'None listed','pattaya':'None listed'},
  VN: {'hanoi':'None listed','ho chi minh city':'None listed'},
  NP: {kathmandu:'None listed'}, ID:{jakarta:'None listed'},
  PE: {lima:'None listed'}, ET:{'addis ababa':'None listed'},
  ER: {asmara:'None listed'}, KH:{'phnom penh':'None listed','siem reap':'Very low'},
  BR: {manaus:'Low'}, CO:{cartagena:'Very low'}, ZW:{harare:'Very low',bulawayo:'Very low'},
  LA:{vientiane:'Very low'}, BD:{dhaka:'Very low',chittagong:'Very low'},
  NI:{managua:'Very low'}, PA:{'panama city':'None listed'}, VE:{caracas:'None listed'},
  IN:{delhi:'Low','new delhi':'Low',mumbai:'Low',kolkata:'Low',chennai:'Low',bengaluru:'Low'},
  ZA:{'cape town':'None listed',johannesburg:'None listed'},
  PH:{manila:'None listed'}, DO:{'santo domingo':'None listed'}
};
const regional = {
  KE:'Most of Kenya is high risk. Nairobi city and highlands above 2,500 m have very low risk.',
  TH:'Risk increases in forested border areas near Myanmar, Cambodia and Laos. Check trips outside the city.',
  VN:'Rural areas can carry risk even when the large cities on your route do not.',
  IN:'Check Mizoram, Odisha and Tripura separately. Most other areas have low risk.',
  ID:'Papua has high risk. Risk is low in Bali and much of Java outside Jakarta.',
  ZA:'Check the northeast and Kruger National Park, especially from September through May.',
  BR:'The Amazon basin has low risk under UK guidance. Other regions differ.',
  BD:'Check the Chittagong Hill Tracts separately from Chittagong city.',
  ZW:'The Zambezi valley has year-round risk. Other areas vary by altitude and season.',
  ET:'Areas below 2,000 m outside Addis Ababa can have high risk.',
  TZ:'Risk is high below 1,800 m. Check Zanzibar separately.',
  NP:'Check lowland travel below 1,500 m separately from Kathmandu.',
  PE:'Check rural areas and Amazon routes separately from Lima.',
  PH:'Rural routes and island travel can differ from city stays.',
  BW:'Northern Botswana has higher risk from October through May.',
  KH:'Check travel outside Phnom Penh and the main temple areas.',
  PK:'Risk varies above and below 2,000 m.',
  NA:'The region and travel month both matter, especially in the north.',
  MY:'Check inland forest travel in Sabah and Sarawak separately.',
  CO:'Location, elevation and rural stays all matter.',
  PG:'Risk is high below 1,800 m and very low above it.'
};
const variable = new Set('AF BT BO CR DO EC ER SZ GF GT GY HN IR IQ LA MR NI KP PA SA KR SY VE YE'.split(' '));
function assess(place) {
  const code = place.country_code;
  const cityName = place.name.trim().toLowerCase();
  const cityLevel = local[code]?.[cityName];
  const advice = (level, note, scope='Country guidance', source=ukSource) =>
    ({level, note, scope, source});
  if (!code) return advice('Location needed','Search for a city to match its travel guidance. GPS coordinates alone do not identify your itinerary.', 'No country match', null);
  if (typeof cityLevel === 'string' && (!place.feature_code || place.feature_code.startsWith('PPL'))) {
    return advice(cityLevel, regional[code] || 'This category applies to the city. Check any other stops separately.', 'City guidance');
  }
  if (code === 'MM') return advice('Uncertain','UK guidance flags uncertainty across Myanmar. Discuss preventive medicine for any travel below 1,000 m with a travel clinician.');
  if (high.has(code)) return advice('High','Discuss preventive medicine with a travel clinician before departure. Plan protection against mosquito bites every night.');
  if (eliminated.has(code)) return advice('No endemic spread','WHO lists this destination as malaria-free or without ongoing endemic transmission. Occasional local cases are possible. Check recent notices.', 'WHO country status', whoSource);
  if (['MX','TR','BN'].includes(code)) return advice('Very low','Prevent mosquito bites. Check your exact route for updates.');
  if (['HT','VU','SD'].includes(code)) return advice('Risk present','Ask a travel clinician about preventive medicine before traveling.');
  if (regional[code] || variable.has(code)) return advice('Varies by area',regional[code] || 'Check the specific region, trip dates and overnight stops in the country guide.');
  return advice('Not classified','We could not match a risk category. Check official destination guidance before travel. Missing data does not mean low risk.', 'No matching rule',null);
}
