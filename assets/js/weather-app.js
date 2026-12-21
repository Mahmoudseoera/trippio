(() => {
  'use strict';

  /* ---------- Config ---------- */
  const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
  const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
  const YEAR = 2025;

  // Rating thresholds
  const T = {
    COLD_MAX: 14,        // below this: too cold
    IDEAL_MIN: 18,
    IDEAL_MAX: 28,
    MODERATE_MAX: 33,    // above this: extreme heat
    RAIN_LOW_MM: 50,     // ideal needs rain at or below this
    RAIN_HIGH_MM: 100    // above this: too wet
  };

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const form = $('searchForm');
  const input = $('cityInput');
  const searchBtn = $('searchBtn');
  const grid = $('monthGrid');
  const message = $('message');
  const resultHead = $('resultHead');
  const placeName = $('placeName');
  const bestSummary = $('bestSummary');
  const presets = document.querySelectorAll('.preset');

  /* ---------- Inline SVG icons ---------- */
  const svg = (inner) =>
    `<svg class="month__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  const ICONS = {
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    sunCloud: svg('<path d="M12 2v2M4.9 4.9l1.4 1.4M2 12h2M19.1 4.9l-1.4 1.4"/><path d="M16 11a4 4 0 0 0-7.6-1.5"/><path d="M17.5 21H9a4 4 0 1 1 .7-7.9A5.5 5.5 0 0 1 17.5 21Z"/>'),
    snow: svg('<path d="M12 2v20M4.2 7l15.6 10M4.2 17 19.8 7"/><path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M3 9.5l3.2.4-.6 3.1M21 14.5l-3.2-.4.6-3.1M3 14.5l3.2-.4-.6-3.1M21 9.5l-3.2.4.6 3.1"/>'),
    rain: svg('<path d="M17 14a4 4 0 0 0 .5-8A6 6 0 0 0 6 7.5 4.5 4.5 0 0 0 7 14"/><path d="M8 17v3M12 16v4M16 17v3"/>')
  };

  /* ---------- API ---------- */
  async function fetchJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return res.json();
  }

  async function geocode(city) {
    const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const data = await fetchJSON(url);
    const hit = data.results && data.results[0];
    if (!hit) throw new Error('NOT_FOUND');
    return { name: hit.name, country: hit.country || '', lat: hit.latitude, lng: hit.longitude };
  }

  async function fetchClimate(lat, lng) {
    const url = `${ARCHIVE_URL}?latitude=${lat}&longitude=${lng}` +
      `&start_date=${YEAR}-01-01&end_date=${YEAR}-12-31` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    const data = await fetchJSON(url);
    if (!data.daily || !data.daily.time) throw new Error('NO_DATA');
    return data.daily;
  }

  /* ---------- Aggregation: daily -> monthly ---------- */
  function aggregateMonthly(daily) {
    const buckets = Array.from({ length: 12 }, () => ({ sumMax: 0, sumMin: 0, rain: 0, n: 0 }));

    daily.time.forEach((date, i) => {
      const max = daily.temperature_2m_max[i];
      const min = daily.temperature_2m_min[i];
      const rain = daily.precipitation_sum[i];
      if (max == null || min == null) return;          // skip missing days

      const b = buckets[Number(date.slice(5, 7)) - 1];
      b.sumMax += max;
      b.sumMin += min;
      b.rain += rain ?? 0;
      b.n += 1;
    });

    return buckets.map((b, m) => {
      if (!b.n) return { month: m, empty: true };
      const max = b.sumMax / b.n;
      const min = b.sumMin / b.n;
      return { month: m, max, min, avg: (max + min) / 2, rain: b.rain, empty: false };
    });
  }

  /* ---------- Rating logic ---------- */
  function rate({ avg, rain }) {
    if (avg > T.MODERATE_MAX) return { cls: 'hot', label: 'Too Hot', icon: 'sun' };
    if (avg < T.COLD_MAX)     return { cls: 'cold', label: 'Too Cold', icon: 'snow' };
    if (rain > T.RAIN_HIGH_MM) return { cls: 'cold', label: 'Too Wet', icon: 'rain' };

    const idealTemp = avg >= T.IDEAL_MIN && avg <= T.IDEAL_MAX;
    if (idealTemp && rain <= T.RAIN_LOW_MM) return { cls: 'ideal', label: 'Best Time', icon: 'sunCloud' };

    // Warm-side moderate gets a sun, cool-side moderate gets sun + cloud
    return { cls: 'moderate', label: 'Acceptable', icon: avg >= T.IDEAL_MAX ? 'sun' : 'sunCloud' };
  }

  /* ---------- Rendering ---------- */
  const card = $('waveCard');
  const summary = $('waveSummary');
  const tones = { cold: '#28679c', ideal: '#14745b', moderate: '#946300', hot: '#b83f31' };

  function renderGrid(stats) {
    const current = new Date().getMonth();
    const values = stats.filter(s => !s.empty).map(s => s.avg);
    if (!values.length) throw new Error('NO_DATA');
    const low = Math.min(...values);
    const range = Math.max(...values) - low;
    const points = stats.map(s => {
      if (s.empty) return null;
      const fraction = range ? (s.avg - low) / range : .5;
      return {
        x: s.month * 100 + 50,
        y: 220 - 142 * fraction,
        color: ['#459ec6','#45aea5','#82b783','#dbb354','#ec9952','#e56948'][Math.round(fraction * 5)]
      };
    });

    // Join adjacent monthly averages with horizontal tangents. Leave data gaps open.
    const stops = [];
    const paths = [];
    const dots = [];
    points.forEach((point, i) => {
      if (!point) return;
      const {x, y, color} = point;
      const prev = points[i - 1];
      stops.push('<stop offset="' + x / 1200 + '" stop-color="' + color + '"/>');
      if (prev) {
        const mid = x - 50;
        const curve = 'M' + prev.x + ' ' + prev.y + ' C' + mid + ' ' + prev.y + ' ' + mid + ' ' + y + ' ' + x + ' ' + y;
        paths.push('<path d="' + curve + 'V250H' + prev.x + 'Z" fill="url(#waveColors)" mask="url(#waveFade)"/>' +
          '<path d="' + curve + '" fill="none" stroke="url(#waveColors)" stroke-width="5" stroke-linecap="round"/>');
      }
      dots.push('<circle cx="' + x + '" cy="' + y + '" r="' + (i === current ? 12 : 7) +
        '" fill="' + (i === current ? '#b78625' : color) + '" stroke="white" stroke-width="3"/>');
    });
    grid.innerHTML = '<svg aria-hidden="true" viewBox="0 0 1200 260" preserveAspectRatio="none">' +
      '<defs><linearGradient id="waveColors" gradientUnits="userSpaceOnUse" x2="1200">' + stops.join('') +
      '</linearGradient><linearGradient id="waveOpacity" x2="0" y2="100%"><stop stop-color="white" stop-opacity=".45"/><stop offset="1" stop-color="white" stop-opacity=".02"/></linearGradient>' +
      '<mask id="waveFade"><rect width="1200" height="260" fill="url(#waveOpacity)"/></mask>' +
      '<pattern id="waveLines" width="100" height="260" patternUnits="userSpaceOnUse"><path d="M50 35V250" stroke="#dfe6ea"/></pattern></defs>' +
      '<rect width="1200" height="250" fill="url(#waveLines)"/>' + paths.join('') + dots.join('') + '</svg>';

    const buttons = stats.map((s, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wave-month';
      const rating = s.empty ? null : rate(s);
      button.style.setProperty('--tone', rating ? tones[rating.cls] : 'inherit');
      button.innerHTML = '<span>' + MONTHS[i].slice(0, 3) + (s.empty ? ' No data' :
        '<b>' + Math.round(s.avg) + '&deg;C</b><small>' + rating.label + '</small>') + '</span>';
      if (i === current) {
        button.setAttribute('aria-current','date');
        const top = points[i] ? points[i].y - 21 : 110;
        button.insertAdjacentHTML('beforeend','<span class="wave-pin" style="top:' + top + 'px">This month</span>');
      }
      button.addEventListener('click', () => select(i));
      grid.append(button);
      return button;
    });

    function select(i) {
      const s = stats[i];
      buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === i)));
      const title = '<div><strong>' + MONTHS[i] + '</strong><small>' + (i === current ? 'Current month' : 'Selected month') + '</small></div>';
      if (s.empty) {
        summary.innerHTML = title + 'No records available';
        return;
      }
      const r = rate(s);
      summary.innerHTML = ICONS[r.icon] + title +
        '<div><strong>' + Math.round(s.max) + '&deg; / ' + Math.round(s.min) + '&deg;C</strong><small>Average high / low</small></div>' +
        '<div><strong>' + Math.round(s.rain) + ' mm</strong><small>Monthly rainfall</small></div>' +
        '<div><strong style="color:' + tones[r.cls] + '">' + r.label + '</strong><small>Travel comfort</small></div>';
    }
    select(current);
    card.hidden = false;
    grid.parentElement.scrollLeft = (current + .5) * grid.offsetWidth / 12 - grid.parentElement.clientWidth / 2;
  }

  function renderSummary(place, stats) {
    placeName.textContent = place.country ? `${place.name}, ${place.country}` : place.name;

    const best = stats.filter((s) => !s.empty && rate(s).cls === 'ideal').map((s) => MONTHS[s.month]);
    bestSummary.textContent = '';
    if (best.length) {
      const strong = document.createElement('strong');
      strong.textContent = best.join(', ');
      bestSummary.append('Best months: ', strong);
    } else {
      bestSummary.textContent = 'No month hits the ideal range here. Compare temperatures below.';
    }
    $('climateTitle').textContent = 'When is the best time to visit ' + place.name + '?';
    showMessage('');
    resultHead.hidden = false;
  }

  function showMessage(text) {
    message.textContent = text;
    message.hidden = !text;
  }

  /* ---------- Controller ---------- */
  let requestId = 0;   // ignore stale responses if the user searches again

  async function search(city) {
    const query = city.trim();
    if (!query) return;

    const id = ++requestId;
    showMessage('');
    resultHead.hidden = true;
    searchBtn.disabled = true;
    card.hidden = true;
    showMessage('Loading monthly temperatures...');
    $('climateTitle').textContent = 'When is the best time to visit?';

    try {
      const place = await geocode(query);
      const daily = await fetchClimate(place.lat, place.lng);
      if (id !== requestId) return;

      const stats = aggregateMonthly(daily);
      renderGrid(stats);
      renderSummary(place, stats);
    } catch (err) {
      if (id !== requestId) return;
      grid.innerHTML = '';
      grid.removeAttribute('aria-busy');
      showMessage(err.message === 'NOT_FOUND'
        ? `We couldn't find "${query}". Check the spelling or try a nearby city.`
        : 'Weather data did not load. Check your connection and try again.');
    } finally {
      if (id === requestId) searchBtn.disabled = false;
    }
  }

  function setActivePreset(city) {
    presets.forEach((p) => p.classList.toggle('is-active', p.dataset.city.toLowerCase() === city.trim().toLowerCase()));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    setActivePreset(input.value);
    search(input.value);
  });

  presets.forEach((btn) => btn.addEventListener('click', () => {
    input.value = btn.dataset.city;
    setActivePreset(btn.dataset.city);
    search(btn.dataset.city);
  }));

  // Load a default destination on first paint
  input.value = 'Luxor';
  setActivePreset('Luxor');
  search('Luxor');
})();
