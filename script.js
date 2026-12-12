'use strict';

const byId = id => document.getElementById(id);
const city = byId('city');
const matches = byId('matches');
const report = byId('report');
const notice = byId('notice');
const weather = byId('weather');
const metrics = byId('metrics');
const destinations = 'https://wwwnc.cdc.gov/travel/destinations/list';
const examples = {
  Yangon: ['Myanmar', 'MM', 16.81, 96.16],
  Nairobi: ['Kenya', 'KE', -1.29, 36.82],
  Bangkok: ['Thailand', 'TH', 13.76, 100.50],
  Accra: ['Ghana', 'GH', 5.56, -0.19]
};
// Only link directly where the CDC destination slug is known.
const slugs = {
  MM:'burma', KE:'kenya', TH:'thailand', GH:'ghana', IN:'india', NG:'nigeria',
  BR:'brazil', VN:'vietnam', UG:'uganda', TZ:'tanzania', ID:'indonesia',
  ET:'ethiopia', KH:'cambodia', ZA:'south-africa', PH:'philippines',
  BD:'bangladesh', PK:'pakistan', PE:'peru', CO:'colombia', MX:'mexico',
  JP:'japan', FR:'france', AU:'australia', CA:'canada', GB:'united-kingdom'
};
let active;

function begin() {
  active?.abort();
  active = new AbortController();
  matches.replaceChildren();
  notice.textContent = '';
  report.hidden = true;
  return active.signal;
}

async function request(endpoint, parameters, signal) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(parameters);
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
    credentials: 'omit'
  });
  if (!response.ok) throw new Error('Service unavailable');
  return response.json();
}

function validPlace({latitude, longitude}) {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
    Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}

function label(place) {
  return [...new Set([place.name, place.admin1, place.country].filter(Boolean))].join(', ');
}

byId('search').onsubmit = async event => {
  event.preventDefault();
  const signal = begin();
  const name = city.value.trim();
  if (name.length < 2) {
    notice.textContent = 'Enter at least two letters.';
    city.focus();
    return;
  }
  notice.textContent = 'Finding places…';
  try {
    const data = await request('https://geocoding-api.open-meteo.com/v1/search',
      {name, count: 6, language: 'en'}, signal);
    if (signal.aborted) return;
    const places = (data.results || []).filter(p => p?.name && validPlace(p));
    if (places.length === 1) return show(places[0]);
    notice.textContent = places.length ? 'Select your destination' : 'No match. Try a nearby town or check the spelling.';
    for (const place of places) {
      const button = document.createElement('button');
      const ambiguous = places.some(other => other !== place && label(other) === label(place));
      button.textContent = label(place) + (ambiguous
        ? ' (' + place.latitude.toFixed(3) + '°, ' + place.longitude.toFixed(3) + '°)' : '');
      button.onclick = () => show(place);
      matches.append(button);
    }
    matches.firstChild?.focus({preventScroll:true});
  } catch {
    if (!signal.aborted) notice.textContent = 'Search is unavailable. Try again or choose an example city below.';
  }
};
city.oninput = begin;
city.onkeydown = event => { if (event.key === 'Escape') begin(); };
matches.onkeydown = event => {
  if (event.key === 'Escape') { begin(); city.focus(); }
  if (event.key === 'ArrowDown') event.target.nextElementSibling?.focus();
  if (event.key === 'ArrowUp') (event.target.previousElementSibling || city).focus();
};
byId('reset').onclick = () => {
  begin();
  byId('explore').scrollIntoView();
  city.focus({preventScroll:true});
  city.select();
};
for (const button of document.querySelectorAll('[data-city]')) {
  button.onclick = () => {
    const name = button.dataset.city;
    const [country, country_code, latitude, longitude] = examples[name];
    show({name, country, country_code, latitude, longitude});
  };
}
byId('near').onclick = () => {
  const signal = begin();
  const unavailable = () => {
    if (!signal.aborted) notice.textContent = 'Location unavailable. Search for a town instead.';
  };
  if (!navigator.geolocation) return unavailable();
  notice.textContent = 'Requesting your location…';
  navigator.geolocation.getCurrentPosition(({coords}) => {
    if (signal.aborted) return;
    if (!validPlace(coords)) return unavailable();
    show({name: 'Your location', latitude: coords.latitude, longitude: coords.longitude});
  }, unavailable, {timeout: 10000, maximumAge: 60000});
};

function show(place) {
  const signal = begin();
  const latitude = place.latitude.toFixed(2);
  const longitude = place.longitude.toFixed(2);
  city.value = place.name === 'Your location' ? '' : place.name;
  byId('place').textContent = label(place);
  displayRisk(place);
  const stamp = byId('stamp');
  stamp.textContent = latitude + '°, ' + longitude + '°';
  const guide = byId('guide');
  const slug = slugs[place.country_code];
  guide.href = slug ? 'https://wwwnc.cdc.gov/travel/destinations/traveler/none/' + slug : destinations;
  guide.textContent = slug ? 'CDC guide for ' + place.country : 'Find your destination at CDC';
  metrics.replaceChildren();
  weather.textContent = '';
  report.hidden = false;
  const conditions = byId('conditions');
  conditions.open = false;
  conditions.ontoggle = () => {
    if (!conditions.open || signal.aborted) return;
    conditions.ontoggle = null;
    return loadWeather(latitude, longitude, stamp, signal);
  };
  report.focus({preventScroll:true});
  report.scrollIntoView({block:'start'});
}

async function loadWeather(latitude, longitude, stamp, signal) {
  if (signal.aborted) return;
  weather.textContent = 'Loading local conditions…';
  try {
    const data = await request('https://api.open-meteo.com/v1/forecast', {
      latitude, longitude, current:'temperature_2m,relative_humidity_2m,precipitation', timezone:'auto'
    }, signal);
    if (signal.aborted) return;
    const current = data.current;
    if (!current?.time || !Number.isFinite(Date.parse(current.time))) throw new Error('Missing time');
    const rows = [
      ['Temperature', current.temperature_2m, '°C'],
      ['Humidity', current.relative_humidity_2m, '%'],
      ['Precipitation', current.precipitation, ' mm'],
      ['Elevation', data.elevation, ' m']
    ];
    if (!rows.slice(0,3).some(([,value]) => Number.isFinite(value))) throw new Error('No weather');
    for (const [title, value, unit] of rows) {
      const group = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = title;
      detail.textContent = Number.isFinite(value) ? value + unit : 'Unavailable';
      group.append(term, detail);
      metrics.append(group);
    }
    stamp.append(' — ' + current.time.replace('T',' ') + ' local time');
    const source = document.createElement('a');
    source.href = 'https://open-meteo.com/';
    source.textContent = 'Open-Meteo';
    weather.replaceChildren('Local conditions from ', source);
  } catch {
    if (signal.aborted) return;
    const retry = document.createElement('button');
    retry.textContent = 'Retry weather';
    retry.onclick = () => loadWeather(latitude, longitude, stamp, signal);
    weather.replaceChildren('Local weather unavailable. ', retry);
  }
}

const quiz = byId('quiz');
const questions = byId('questions');
const plan = byId('plan');
const prompts = {
  outdoors: 'Plan a repellent and clothing routine for evenings and nights outside.',
  sleep: 'Ask about an insecticide-treated net and how to use it at each overnight stop.',
  long: 'Review the dates of every stop and how to cover the full trip with any prescribed medicine.',
  first: 'Review each stop, travel date and overnight stay. Ask which areas have malaria transmission.',
  child: 'Bring the child’s age and weight. Ask about suitable medicine and mosquito protection for young children.',
  pregnancy: 'Discuss whether to postpone travel and which prevention options are safe during pregnancy.',
  hiv: 'Review your HIV medicines with your clinician and ask about interactions with malaria medicine.'
};
for (const button of document.querySelectorAll('[data-open]')) {
  button.onclick = () => byId(button.dataset.open).showModal();
}
for (const button of document.querySelectorAll('.close')) {
  button.onclick = () => button.closest('dialog').close();
}
questions.onsubmit = event => {
  event.preventDefault();
  const items = ['Ask if you need malaria medicine for your route and when to start and stop it.',
    ...Array.from(questions.querySelectorAll(':checked'), box => prompts[box.value]),
    'Choose a repellent and plan how to keep mosquitoes out of your sleeping area.'];
  plan.querySelector('ul').replaceChildren(...items.map(text => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
  questions.hidden = true;
  plan.hidden = false;
  plan.querySelector('h3').focus();
};
function edit() {
  plan.hidden = true;
  questions.hidden = false;
  plan.querySelector('ul').replaceChildren();
}
byId('edit').onclick = () => {
  edit();
  questions.querySelector('input').focus();
};
function clearAnswers() {
  questions.reset();
  edit();
}
quiz.onclose = clearAnswers;
window.addEventListener('pagehide', () => {
  quiz.close();
  clearAnswers();
});

function displayRisk(place) {
  const result = assess(place);
  const locationActions = byId('reset');
  locationActions.textContent = place.country_code ? 'Change location' : 'Enter city for risk guidance';
  byId('scope').textContent = result.scope;
  const risk = byId('risk');
  risk.textContent = result.level;
  risk.dataset.level = result.level;
  byId('reason').textContent = result.note;
  const source = byId('source');
  source.hidden = !result.source;
  source.href = result.source || destinations;
  source.textContent = result.source === whoSource ? 'WHO country list' : 'UK travel guidance (July 2026)';
  byId('country').textContent = place.country ? 'Annual incidence in ' + place.country : 'National annual incidence';
  const trend = byId('trend');
  trend.replaceChildren();
  const rates = incidence[place.country_code];
  byId('units').textContent = rates
    ? 'Estimated cases per 1,000 people at risk per year, nationwide.'
    : 'No national series available for this selection. Missing data does not imply zero cases.';
  if (!rates) return;
  const peak = Math.max(...rates, 0.01);
  rates.forEach((rate, index) => {
    const bar = document.createElement('div');
    const amount = document.createElement('b');
    const column = document.createElement('i');
    const year = document.createElement('span');
    amount.textContent = rate === null ? '—' : rate.toLocaleString('en', {maximumFractionDigits:3});
    year.textContent = 2020 + index;
    column.style.height = (100 * rate / peak) + 'px';
    column.style.animationDelay = index * 70 + 'ms';
    bar.append(amount, column, year);
    trend.append(bar);
  });
}
