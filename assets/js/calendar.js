/* Nuraya Nights availability calendar.
   Reads /api/availability?property=<slug> (a serverless function that reads Uplisting).
   Falls back to a plain "check on the booking page" button if the feed is unavailable. */
(function () {
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const gbp = n => '£' + Math.round(n).toLocaleString('en-GB');

  function demoData() { // localhost preview only, never used on the live site
    const days = [], t = new Date(); t.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const d = new Date(t); d.setDate(t.getDate() + i);
      const blocked = (i % 17 >= 5 && i % 17 <= 8) || (i % 29 >= 20 && i % 29 <= 24);
      days.push({ d: iso(d), a: !blocked, r: 99 + (d.getDay() >= 5 ? 20 : 0), m: 2, ca: false, cd: false });
    }
    return { days, demo: true };
  }

  function init(root) {
    const slug = root.dataset.slug, base = root.dataset.base, max = +root.dataset.max || 2;
    const guestsSel = document.querySelector('.js-guests');
    const fromEl = document.querySelector('[data-from-price]');
    const state = { days: {}, month: null, start: null, end: null, mobile: matchMedia('(max-width:760px)').matches };
    const today = iso(new Date());

    const fail = msg => {
      root.innerHTML = '<div class="cal-fallback"><p>' + msg + '</p><a class="btn primary" target="_blank" rel="noopener" href="' + base + '">Check dates on the booking page</a></div>';
    };

    fetch('/api/availability?property=' + encodeURIComponent(slug))
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(err => {
        if (['localhost', '127.0.0.1'].includes(location.hostname)) return demoData();
        throw err;
      })
      .then(data => {
        (data.days || []).forEach(x => { state.days[x.d] = x; });
        const first = (data.days || []).find(x => x.d >= today && x.a);
        if (!first) throw new Error('empty');
        const m = parse(today); state.month = new Date(m.getFullYear(), m.getMonth(), 1);
        state.demo = !!data.demo;
        const rates = (data.days || []).filter(x => x.a && x.d >= today && x.r).map(x => x.r);
        if (fromEl && rates.length) fromEl.textContent = 'From ' + gbp(Math.min.apply(null, rates)) + ' / night';
        render();
      })
      .catch(() => fail('Live availability is not available right now.'));

    function nightsFree(a, b) { // nights from a (arrive) up to but not including b (depart)
      for (let d = a; d < b; d = addDays(d, 1)) { const x = state.days[d]; if (!x || !x.a) return false; }
      return true;
    }
    function minStay(a) { const x = state.days[a]; return (x && x.m) || 1; }

    function pick(d) {
      const x = state.days[d];
      if (!state.start || (state.start && state.end)) { // new arrival
        if (!x || !x.a || x.ca || d < today) return;
        state.start = d; state.end = null;
      } else if (d <= state.start) {
        if (!x || !x.a || x.ca || d < today) return;
        state.start = d;
      } else {
        const dep = state.days[d] || {};
        const ok = nightsFree(state.start, d) && !dep.cd;
        if (!ok) { state.start = (x && x.a && !x.ca) ? d : null; state.end = null; return; }
        state.end = d;
      }
    }

    function monthHtml(y, m) {
      const first = new Date(y, m, 1), pad = (first.getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate();
      let h = '<div class="cal-m"><div class="cal-mt">' + MONTHS[m] + ' ' + y + '</div><div class="cal-g">' + DOW.map(x => '<i>' + x + '</i>').join('');
      for (let i = 0; i < pad; i++) h += '<span></span>';
      for (let n = 1; n <= len; n++) {
        const d = iso(new Date(y, m, n)), x = state.days[d];
        let cls = 'cal-d', dis = false;
        if (d < today || !x) { cls += ' off'; dis = true; }
        else if (!x.a) { cls += ' booked'; dis = true; }
        if (state.start === d) cls += ' sel start';
        if (state.end === d) cls += ' sel end';
        if (state.start && state.end && d > state.start && d < state.end) cls += ' mid';
        h += '<button type="button" class="' + cls + '" data-d="' + d + '"' + (dis && !(state.start && !state.end && d > state.start && x && !x.cd) ? ' disabled' : '') + '>' + n + '</button>';
      }
      return h + '</div></div>';
    }

    function render() {
      const y = state.month.getFullYear(), m = state.month.getMonth();
      const second = new Date(y, m + 1, 1);
      let h = '<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" aria-label="Previous month"' + (state.month <= parse(today.slice(0, 8) + '01') ? ' disabled' : '') + '>‹</button><div class="cal-key"><span class="k free"></span>Available <span class="k busy"></span>Booked</div><button type="button" class="cal-nav" data-nav="1" aria-label="Next month">›</button></div>';
      h += '<div class="cal-months">' + monthHtml(y, m) + (state.mobile ? '' : monthHtml(second.getFullYear(), second.getMonth())) + '</div>';
      let sum = '<p class="cal-hint">Select your arrival date, then your departure date.</p>', can = false;
      if (state.start && !state.end) {
        sum = '<p class="cal-hint">Arriving <b>' + fmt(state.start) + '</b>. Now choose your departure date' + (minStay(state.start) > 1 ? ' (minimum stay ' + minStay(state.start) + ' nights)' : '') + '.</p>';
      }
      if (state.start && state.end) {
        const n = Math.round((parse(state.end) - parse(state.start)) / 864e5), min = minStay(state.start);
        let total = 0, haveRates = true;
        for (let d = state.start; d < state.end; d = addDays(d, 1)) { const r = state.days[d] && state.days[d].r; if (r) total += r; else haveRates = false; }
        if (n < min) {
          sum = '<p class="cal-hint warn">The minimum stay for these dates is ' + min + ' nights. Choose a later departure date.</p>';
        } else {
          can = true;
          sum = '<div class="cal-sum"><div><b>' + fmt(state.start) + ' → ' + fmt(state.end) + '</b><span>' + n + ' night' + (n > 1 ? 's' : '') + (haveRates ? ' · room rate ' + gbp(total) + ' before fees and taxes' : '') + '</span></div></div>';
        }
      }
      h += sum + '<div class="cal-actions"><a class="btn primary cal-go' + (can ? '' : ' disabled') + '" ' + (can ? 'href="' + base + '?guests=' + (guestsSel ? guestsSel.value : 2) + '" target="_blank" rel="noopener"' : 'aria-disabled="true"') + '>Continue to book</a>' + (state.start ? '<button type="button" class="btn link cal-clear">Clear dates</button>' : '') + '</div>';
      if (can) h += '<p class="fine">On the booking page, enter the same dates. Final price, fees and payment are confirmed there.</p>';
      if (state.demo) h += '<p class="fine demo">Demo data for local preview only.</p>';
      root.innerHTML = h;
    }
    function fmt(s) { const d = parse(s); return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3); }

    root.addEventListener('click', e => {
      const b = e.target.closest('button,a'); if (!b) return;
      if (b.dataset.nav) { state.month = new Date(state.month.getFullYear(), state.month.getMonth() + +b.dataset.nav, 1); render(); }
      else if (b.dataset.d) { pick(b.dataset.d); render(); }
      else if (b.classList.contains('cal-clear')) { state.start = state.end = null; render(); }
      else if (b.classList.contains('disabled')) e.preventDefault();
    });
    if (guestsSel) guestsSel.addEventListener('change', () => { if (state.days && state.month) render(); });
  }
  document.querySelectorAll('[data-cal]').forEach(init);
})();
