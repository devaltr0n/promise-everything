(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('js')) root.classList.add('js');
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  function el(tag, text, cls) { var n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; }
  function tell(t) { $('#live').textContent = t; }

  /* price: share of the whole economy per year, in percent. senate: true when the law needs fifty votes. */
  var ECONOMY = 35000;
  var P = {
    health: { side: 'd', senate: true, law: 'Public option', price: 1.4, up: 'retirees and the working class', down: 'the wealthy',
      say: 'Dental, vision, hearing aids, all of it covered. Toenails? Toenails are under review. I\u2019m being honest with you.' },
    tax: { side: 'r', senate: true, law: 'Across-the-board tax cut', price: 2.2, up: 'the suburbs and small business', down: 'young progressives',
      say: 'How do we pay for it? Ooh, great question.' },
    kids: { side: 'd', law: '$250 a month per child', price: 0.7, up: 'the suburbs and the working class', down: 'the wealthy',
      say: 'Every kid in America gets a check, every month. Have you priced kids\u2019 sneakers lately?' },
    schools: { side: 'r', senate: true, law: 'School vouchers for all', price: 0.6, up: 'faith and family voters', down: 'the public sector',
      say: 'Parents run the schools. Not Washington, and not a consultant with a binder.' },
    homes: { side: 'd', senate: true, law: 'Public housing build-out', price: 1.1, up: 'young progressives and new Americans', down: 'the wealthy',
      say: 'We are going to build homes, folks. Millions of \u2019em.' },
    border: { side: 'r', law: 'Border surge', price: 0.3, up: 'retirees and faith and family voters', down: 'new Americans',
      say: 'A border with a door, not a hole. Come in the front, with your papers, and we\u2019ll shake your hand.' },
    corp: { side: 'd', law: 'Corporate tax, 28%', price: -0.525, up: 'small business and the working class', down: 'the wealthy',
      say: 'We\u2019re cutting taxes on the corner store. And raising them on the big outfit.' },
    factories: { side: 'r', law: '10% tariff on imports', price: -0.6, up: 'the working class and small business', down: 'the wealthy',
      say: 'If another country cheats on trade, it pays at the dock. Not you at the register.' }
  };
  var ALL = Object.keys(P), said = [], party = '';

  /* ---------- money ---------- */
  function bn(pct) { var v = Math.round(pct / 100 * ECONOMY); return v ? (v < 0 ? '\u2212$' : '$') + Math.abs(v) + 'B' : '$0'; }
  function big(pct) { var a = Math.abs(pct / 100 * ECONOMY); return a < 0.5 ? '$0' : a >= 999.5 ? '$' + (a / 1000).toFixed(1) + ' trillion' : '$' + Math.round(a) + ' billion'; }
  function sum(ids) { return ids.reduce(function (t, id) { return t + P[id].price; }, 0); }
  function label(v) { return v < -0.001 ? 'New money, every year' : 'New bills, every year'; }
  function row(text, price, id) {
    var li = el('li'); if (id) li.dataset.id = id;
    li.appendChild(el('span', text)); if (price !== undefined) li.appendChild(el('b', price)); return li;
  }

  /* ---------- the wall ---------- */
  var touched = false;
  function side(s) { root.dataset.side = s; }
  function both(then) {
    if (root.classList.contains('both')) { if (then) then(); return; }
    var img = $(root.dataset.start === 'd' ? '.side-r img' : '.side-d img');
    img.loading = 'eager'; root.classList.add('both');
    var go = function () { (img.decode ? img.decode() : Promise.resolve()).then(function () { if (then) then(); }, function () {}); };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  }
  function afterLoad() {
    setTimeout(function () {
      both(function () {
        if (calm) return;
        setTimeout(function () { if (!touched && scrollY < innerHeight * 0.5) side(root.dataset.side === 'd' ? 'r' : 'd'); }, 1600);
      });
    }, 900);
  }
  if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad);

  /* ---------- the rally ---------- */
  var lines = $('#lines'), total = $('#total'), till = $('#till'), shown = 0, raf;
  function write(v) { total.textContent = big(v); $('#till-total').textContent = big(v); }
  function setTotal(to) {
    cancelAnimationFrame(raf); $('#total-l').textContent = label(to);
    var from = shown, t0 = performance.now(); shown = to;
    if (calm) { write(to); return; }
    (function step(now) { var k = Math.min(1, Math.max(0, (now - t0) / 480)); write(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step); })(t0);
  }
  function caption(say, who) { $('#say').textContent = say; $('#who').textContent = who; }
  function blank() { lines.replaceChildren(row('No promises yet.')); lines.firstChild.className = 'none'; $('#till-last').textContent = 'No promises yet'; }
  function toggle(btn, id) {
    var p = P[id], i = said.indexOf(id);
    touched = true; both(); side(p.side);
    if (i < 0) {
      said.push(id); btn.setAttribute('aria-pressed', 'true'); btn.parentNode.classList.add('yes');
      var e = lines.querySelector('.none'); if (e) e.remove();
      lines.appendChild(row(p.law, bn(p.price), id));
      caption('\u201c' + p.say + '\u201d', 'Plays well with ' + p.up + '. Not with ' + p.down + '.');
      $('#till-last').textContent = p.law;
    } else {
      said.splice(i, 1); btn.setAttribute('aria-pressed', 'false'); btn.parentNode.classList.remove('yes');
      var li = lines.querySelector('[data-id="' + id + '"]'); if (li) li.remove();
      caption('Taken back.', 'Somebody filmed it.');
      if (!said.length) blank(); else $('#till-last').textContent = P[said[said.length - 1]].law;
    }
    var t = sum(said);
    if (t < -0.001) $('#till-last').textContent = label(t);
    setTotal(t); bill(); setParty(p.side === 'd' ? 'D' : 'R'); startLaw();
    tell((i < 0 ? $('#say').textContent + ' ' : 'Taken back. Somebody filmed it. ') + label(t) + ': ' + big(t) + '.');
  }
  $$('#signs li').forEach(function (li) {
    var b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.appendChild(li.firstElementChild); li.appendChild(b);
    b.addEventListener('click', function () { toggle(b, li.dataset.id); });
  });

  function win(e) {
    if (!said.length) { e.preventDefault(); caption('Nobody has ever won that way.', 'Say yes to something.'); tell('Nobody has ever won that way. Say yes to something.'); return; }
    if (calm) return;
    e.preventDefault(); touched = true;
    var target = $('#bill');
    $('.rally').classList.add('torn');
    setTimeout(function () { target.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', '#bill'); target.focus({ preventScroll: true }); }, 380);
    setTimeout(function () { $('.rally').classList.remove('torn'); }, 2600);
  }
  $('#win').addEventListener('click', win); $('#till-win').addEventListener('click', win);

  /* ---------- the bill ---------- */
  function fill(list, ids) { list.replaceChildren.apply(list, ids.map(function (id) { return row(P[id].law, bn(P[id].price)); })); }
  function bill() {
    var ids = said.length ? said : ALL, raw = sum(ids), add = Math.round(raw * 10) / 10, now = 6.2 + add;
    $('#billnote').textContent = said.length === ALL.length ? 'You said yes to all of it.' : !said.length ? 'You promised nothing, so we billed you for all of it.' : said.length === 1 ? 'For one promise.' : 'For ' + WORD[said.length] + ' promises.';
    $('#r-add').textContent = (add < 0 ? '\u2212' : '+') + Math.abs(add).toFixed(1) + '%';
    $('#r-def').textContent = now.toFixed(1) + '%';
    var word = now <= 4 ? 'Under control' : now <= 9 ? 'Wide' : 'Alarming', st = $('#stamp');
    st.textContent = word; st.dataset.w = word;
    $('#r-year').textContent = '$' + (now / 100 * ECONOMY / 1000).toFixed(1) + 'T';
    var vote = ids.filter(function (id) { return P[id].senate; }), pen = ids.filter(function (id) { return !P[id].senate; });
    fill($('#law-senate ul'), vote); $('#law-senate').hidden = !vote.length;
    fill($('#law-pen ul'), pen); $('#law-pen').hidden = !pen.length;
    $('#onfile').replaceChildren.apply($('#onfile'), said.length ? said.map(function (id) { return row(P[id].law); }) : [row('None. They wrote that down too.')]);
    $('#owe').textContent = big(raw);
    $('#owe-l').textContent = !said.length ? 'You promised nothing. This is all of it, every year' : raw < -0.001 ? 'You would bring in, every year' : 'You promised, every year';
    stick();
  }

  /* ---------- the pen: strokes are lists of [x, y] in a box 1000 by 300 ---------- */
  /* while the pen or the count moves the buttons stay reachable, they only say that they are busy */
  function busy(b, on) { if (on) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }
  function isBusy(b) { return b.hasAttribute('aria-disabled'); }
  var strokes = [], pad = $('#pad'), ink = $('#ink'), ink2 = $('#ink2'), note = $('#signnote'), auto = $('#autosign'), drawing = null, timer = 0, signed = false;
  function paint(c, list, part) {
    var r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d));
    var g = c.getContext('2d'), k = Math.min(c.width / 1000, c.height / 300), oy = (c.height - 300 * k) / 2, seen = 0;
    var end = list.reduce(function (n, s) { return n + s.length; }, 0) * (part === undefined ? 1 : part);
    g.strokeStyle = '#17306b'; g.lineCap = g.lineJoin = 'round';
    list.forEach(function (s) {
      var w = 8;
      for (var i = 1; i < s.length && seen + i < end; i++) {
        var a = s[i - 1], b = s[i], p = s[i - 2] || a, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        var want = Math.max(3.4, (5 + 9 * Math.max(0, (dy * .85 + dx * .2) / len)) * Math.max(.5, 1 - len / 120));
        w += (want - w) * .35; g.lineWidth = w * k;
        g.beginPath(); g.moveTo((p[0] + a[0]) / 2 * k, oy + (p[1] + a[1]) / 2 * k);
        g.quadraticCurveTo(a[0] * k, oy + a[1] * k, (a[0] + b[0]) / 2 * k, oy + (a[1] + b[1]) / 2 * k); g.stroke();
      }
      seen += s.length;
    });
  }
  function curve(pts) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c;
      for (var t = 0; t < 1; t += .1) out.push([0, 1].map(function (n) {
        return .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      }));
    }
    return out;
  }
  var ready = [
    curve([[150, 78], [138, 150], [118, 236], [104, 262], [98, 236], [150, 132], [232, 52], [300, 44], [312, 88], [252, 132], [176, 152], [214, 168], [262, 214], [306, 236], [340, 206], [366, 170], [384, 166], [380, 194], [360, 220], [372, 232], [408, 206], [434, 172], [438, 204], [446, 226], [482, 186], [500, 172], [500, 204], [512, 228], [546, 196], [590, 110], [606, 60], [590, 62], [566, 150], [566, 216], [590, 228], [640, 188], [668, 176], [664, 208], [682, 224], [736, 190], [820, 176], [930, 168]]),
    curve([[170, 274], [330, 262], [560, 256], [780, 250], [905, 236]])
  ];
  function clock() { return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace('AM', 'a.m.').replace('PM', 'p.m.'); }
  function sign() {
    signed = true; var t = clock();
    note.textContent = 'Signed at ' + t + ' Nobody read it to you.'; auto.textContent = 'Sign again';
    $('#signed-l').textContent = 'Signed by you at ' + t; paint(ink2, strokes); tell(note.textContent); stick();
  }
  function clear() {
    strokes = []; signed = false; clearTimeout(timer);
    note.textContent = 'Sign here.'; auto.textContent = 'Sign it for me'; $('#signed-l').textContent = 'Not signed. It counts anyway.';
    paint(ink, []); paint(ink2, []); stick();
  }
  function boxed(e) {
    var r = ink.getBoundingClientRect(), k = Math.min(r.width / 1000, r.height / 300);
    return [(e.clientX - r.left) / k, (e.clientY - r.top - (r.height - 300 * k) / 2) / k];
  }
  pad.addEventListener('pointerdown', function (e) {
    if (e.button || isBusy(auto)) return;
    if (signed) clear();
    clearTimeout(timer); drawing = [boxed(e)]; strokes.push(drawing); pad.setPointerCapture(e.pointerId); e.preventDefault();
  });
  pad.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(function (ev) {
      var p = boxed(ev), l = drawing[drawing.length - 1];
      if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 5) drawing.push(p);
    });
    paint(ink, strokes);
  });
  function lift() {
    if (!drawing) return;
    drawing = null; clearTimeout(timer);
    if (strokes.reduce(function (a, s) { return a + s.length; }, 0) > 12) timer = setTimeout(sign, 900);
  }
  pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
  auto.addEventListener('click', function () {
    if (isBusy(auto)) return;
    if (signed) { clear(); return; }
    clear(); strokes = ready;
    if (calm) { paint(ink, strokes); sign(); return; }
    var t0 = performance.now(); busy(auto, true);
    (function step(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / 1300)); paint(ink, strokes, p);
      if (p < 1) requestAnimationFrame(step); else { busy(auto, false); sign(); }
    })(t0);
  });

  /* ---------- visitors ---------- */
  var GROUPS = ['workers', 'youth', 'retirees', 'smallbiz', 'wealthy', 'public', 'suburbs', 'newcomers', 'faith'];
  var DEMAND = {
    D: 'Sen. Brewer\u2019s caucus will fund the government if you freeze your own agenda for a year.',
    R: 'Sen. Kallio\u2019s caucus will fund the government if you extend the health-insurance subsidies for two years.'
  };
  var V = {
    walt: { who: 'Walt Kerrigan, 77, retired machinist, Sarasota', title: 'The Laminated Receipt', pic: 'walt',
      text: 'He drove up in a 2011 sedan with 240,000 miles on it to hand-deliver a grocery receipt. He laminated it. \u201cI was good at math my whole life. Still am. That\u2019s my problem. All I want is my check to buy what it bought in \u201927.\u201d',
      a: [
        { t: 'Give seniors an emergency cost-of-living raise.', s: 'Raise for seniors', d: 0.7, D: { retirees: 8, youth: -3 }, r: '\u201cThank you. Now do it every quarter. I\u2019m kidding. I\u2019m not kidding.\u201d' },
        { t: 'Promise inflation will fall. Be patient.', s: 'Patience', D: { retirees: -7 }, r: '\u201cPatient. I\u2019m seventy-seven. You want me to be patient? Look at me.\u201d' },
        { t: 'Blame corporate greed. Name names.', s: 'Blame', D: { retirees: 2, wealthy: -5 }, r: '\u201cFine. Who do I yell at in the ValueBarn? The manager\u2019s a nice kid.\u201d' }],
      next: ['Next visitor', 'dana'] },
    dana: { who: 'Dana Okafor, your chief of staff', title: 'Day Eleven', pic: 'dana', party: true, board: ['11'],
      text: 'Dana has a whiteboard with one number on it: 11. \u201cDay eleven of the shutdown. Seven hundred thousand federal workers home, seven hundred thousand more working without pay, air traffic controllers included.\u201d @ \u201cGerald says the economy loses a billion a week. Which one of us blinks.\u201d',
      a: [
        { t: 'Sign their bill. Reopen the government tonight.', s: 'Reopened. Their bill', dR: 0.3, board: [''],
          D: { public: 4, retirees: 1, suburbs: 1, youth: -3, workers: -1 }, R: { public: 4, retirees: 1, suburbs: 1, smallbiz: -2, wealthy: -1, faith: -1 },
          r: 'Dana erases the 11. \u201cOpen by nine. # will have a statement out by ten. It is three pages.\u201d', enn: 'SHUTDOWN OVER. CALLAHAN FOLDS',
          post: ['Tasha Greene', '@tasha_atc_ewr', 'controller at newark. 11 days no pay, 11 days no mistakes. open the government. then somebody explain why we do this every year'] },
        { t: 'Hold out. Make them own it.', s: 'Holding out', board: ['12', '13'],
          D: { public: -3, smallbiz: -1, youth: 3, workers: 1 }, R: { public: -3, smallbiz: 2, faith: 1, wealthy: 1, workers: -1 },
          r: '\u201cThen it\u2019s a poll fight.\u201d She writes 12 on the board, and 13 underneath it in a lighter pen.', enn: 'DAY TWELVE AND NOBODY BLINKS',
          post: ['Ray Dumont', '@ray_d_smokies_motel', 'i own a motel outside the smokies. park closed 11 days. 40 cancellations. i don\u2019t care whose fault it is. i care who reopens the road'],
          next: ['Three months later', 'ravi'] },
        { t: 'Pay the troops and the controllers. Keep fighting on the rest.', s: 'Troops paid', d: 0.05, board: ['11'],
          D: { retirees: 2, suburbs: 1, public: -2, faith: -1, newcomers: -1 },
          r: 'A one-page bill passes 94 to 3 in an hour. Everyone votes for the troops. Nobody votes for the parks, the passports or WIC.', enn: 'TROOPS PAID, PARKS SHUT: THE A LA CARTE SHUTDOWN',
          post: ['Jen Whitaker', '@suburbmom_of3', 'wic office closed. formula is $28 a can. glad the controllers get paid, genuinely. now do the babies'] }],
      next: ['Next visitor', 'walt'] },
    good: { who: 'Ravi, your pollster', title: 'They Blinked', pic: 'walt', board: ['19'], s: 'They blinked first',
      text: 'Ravi has a crosstab and a fresh shirt, which for Ravi means victory. The shutdown ended on day nineteen, on your terms. \u201cFifty-four percent blamed ~\u2019s caucus. Plus or minus three. Independents moved eight points. Eight. I checked it three times. The third time was for fun.\u201d', next: ['Next visitor', 'walt'] },
    bad: { who: 'Ravi, your pollster', title: 'Day Thirty-Four', pic: 'walt', board: ['34'], s: 'You blinked first',
      text: 'Ravi doesn\u2019t bring a chart, which is how you know. The shutdown ran thirty-four days and ended on ~\u2019s terms. \u201cFifty-one percent blame the White House. Plus or minus three. The controllers\u2019 union ran an ad. It was just a clock. It was very effective.\u201d', next: ['Next visitor', 'walt'] }
  };
  var cur = 'walt', picked = -1, goTo = '', choices = $('#choices'), faces = $('#faces'), answers = $('#answers'), HINT = $('#hint').textContent;
  function feel(v) { return v >= 5 ? 'loves it' : v >= 2 ? 'likes it' : v > 0 ? 'a little happier' : v <= -5 ? 'furious' : v <= -2 ? 'unhappy' : 'a little unhappy'; }
  function effect(a) { return (party === 'R' && a.R) || a.D; }
  function mood(f, set) {
    var said = [];
    faces.classList.toggle('on', !!f); faces.classList.toggle('set', !!set);
    [].forEach.call(faces.children, function (li, i) {
      var v = f ? f[GROUPS[i]] || 0 : 0;
      li.className = v > 0 ? 'up' : v < 0 ? 'down' : '';
      li.querySelector('em').textContent = v ? (v > 0 ? '\u25b2 ' : '\u25bc ') + feel(v) : '';
      if (v) said.push(li.querySelector('b').textContent + ' ' + feel(v));
    });
    return said.join(', ') + '.';
  }
  function text(t) { return t.replace('@', DEMAND[party]).replace('~', party === 'R' ? 'Kallio' : 'Brewer').replace('#', party === 'R' ? 'Tess Calder' : 'Jaz Whitfield'); }
  function board(list) {
    $('#board').hidden = !list; $('#lam').hidden = !!list;
    if (!list) return;
    var n = $('#board-n'); n.replaceChildren(list[0] || '\u00a0');
    if (list[1]) { var s = el('small', list[1]); n.appendChild(s); }
    n.parentNode.classList.toggle('two', !!list[1]);
  }
  function settle(id, name, price) {
    var none = answers.querySelector('.none'), old = answers.querySelector('[data-v="' + id + '"]'), li = row(name, price ? bn(price) : undefined);
    li.dataset.v = id; if (none) none.remove();
    if (old) old.replaceWith(li); else answers.appendChild(li);
  }
  function show(id, focus) {
    var v = V[id]; cur = id; picked = -1; goTo = '';
    $('#ev-who').textContent = v.who; $('#ev-title').textContent = v.title; $('#ev-text').textContent = text(v.text);
    $('#pic-walt').hidden = v.pic !== 'walt'; $('#pic-dana').hidden = v.pic !== 'dana'; $('#party').hidden = !v.party;
    board(v.board);
    choices.replaceChildren.apply(choices, (v.a || []).map(function (a, i) {
      var li = el('li'), b = el('button', a.t, 'ans'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); li.appendChild(b);
      var look = function () { if (picked < 0) mood(effect(a)); }, off = function () { if (picked < 0) mood(null); };
      b.addEventListener('mouseenter', look); b.addEventListener('focus', look); b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
      b.addEventListener('click', function () { pick(i, true); });
      return li;
    }));
    choices.hidden = !v.a; mood(null); faces.hidden = !v.a; $('#event').classList.toggle('later', !v.a);
    $('#echo').hidden = true; $('#hint').hidden = !v.a; $('#hint').textContent = HINT; $('#next').hidden = !!v.a;
    if (!v.a) { goTo = v.next[1]; $('#next').textContent = v.next[0]; settle('dana', v.s); }
    stick();
    if (focus) { var t = $('#ev-title'); t.focus({ preventScroll: true }); if (t.getBoundingClientRect().top < 60) $('#visit').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  }
  function pick(i, loud) {
    var v = V[cur], a = v.a[i], moved;
    if (picked === i && loud) return;
    picked = i;
    [].forEach.call(choices.children, function (li, j) {
      var old = li.querySelector('.back'); if (old) old.remove();
      li.classList.toggle('picked', j === i); li.firstChild.setAttribute('aria-pressed', String(j === i));
      if (j === i) li.appendChild(el('p', text(a.r), 'back'));
    });
    moved = mood(effect(a), true); if (a.board) board(a.board);
    settle(cur, a.s, party === 'R' && a.dR ? a.dR : a.d);
    $('#hint').hidden = !!a.enn; $('#echo').hidden = !a.enn;
    if (a.enn) { $('#enn').textContent = a.enn; $('#ch-name').textContent = a.post[0]; $('#ch-at').textContent = a.post[1]; $('#ch-text').textContent = a.post[2]; }
    var n = a.next || v.next; goTo = n[1]; $('#next').textContent = n[0]; $('#next').hidden = false;
    if (loud) tell(text(a.r) + ' ' + moved);
    stick();
  }
  $('#next').addEventListener('click', function () { show(goTo === 'ravi' ? (Math.random() < 0.45 ? 'good' : 'bad') : goTo, true); });
  function setParty(p) {
    party = p; $$('#party input').forEach(function (r) { r.checked = r.value === p; });
    if (V[cur].party) { $('#ev-text').textContent = text(V[cur].text); if (picked >= 0) pick(picked); }
  }
  $$('#party input').forEach(function (r) { r.addEventListener('change', function () { setParty(r.value); }); });

  /* ---------- fifty votes ---------- */
  var DEAL = {
    haskett: { name: 'Haskett', rider: 'and one bridge at Burnt Hollow, West Virginia', yes: '\u201cAll right. I\u2019m a yes. I\u2019ll hear about it at the diner on Stratton Street, and you\u2019re gonna owe me a pie.\u201d',
      no: '\u201cNo sir. I\u2019ve been a Democrat since my daddy carried a union card. Don\u2019t mean I\u2019ll follow you off a cliff.\u201d', noR: '\u201cNo sir. I\u2019m a Democrat because my daddy carried a union card. Your bill is a long way from that card.\u201d' },
    pawlak: { name: 'Pawlak', rider: 'and steel from the Mahoning Valley, by name', yes: '\u201cFine. Yes. Hank\u2019s gonna call. I\u2019m gonna let it ring.\u201d',
      yesR: '\u201cFine. Yes. Hank\u2019s gonna call to take the credit. I\u2019m gonna let it ring.\u201d', no: '\u201cNo. I read the bill. Page ninety. You know what\u2019s on page ninety.\u201d' },
    ocampo: { name: 'Ocampo', rider: 'and thirty years of water for Arizona', yes: '\u201cOkay. Go for launch. I\u2019m a yes.\u201d', no: '\u201cScrub. The numbers don\u2019t close, and I\u2019ve never flown on numbers that don\u2019t close.\u201d' }
  };
  var senators = $$('#senators li'), seats = $$('#seats circle'), riders = $('#riders'), vote = $('#vote'), yes, wrote, voted, asks = senators.map(function (li) { return li.querySelector('blockquote').textContent; });
  function count() {
    $('#yes').textContent = yes;
    seats.forEach(function (c, i) { c.setAttribute('class', i < yes ? 'aye' : ''); });
    $('#lawnote').textContent = wrote ? WORD[wrote + 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' lines. You wrote one of them.' : 'One line. You wrote it yourself.';
  }
  function startLaw() {
    var mine = said.filter(function (id) { return P[id].senate; }).sort(function (a, b) { return P[b].price - P[a].price; })[0];
    yes = 47; wrote = 0; voted = false;
    riders.replaceChildren(el('li', mine ? $('#signs [data-id="' + mine + '"] span').textContent : 'Everyone gets a tax cut'));
    $('#law-result').hidden = $('#score').hidden = true; vote.textContent = 'Call the vote'; busy(vote, false);
    senators.forEach(function (li, i) {
      var d = DEAL[li.dataset.s], q = li.querySelector('blockquote'), o = li.querySelector('.offers'); if (o) o.remove();
      li.className = ''; q.textContent = asks[i]; q.className = '';
      o = el('div', undefined, 'offers');
      [['Put it in the bill', true], ['Argue instead', false]].forEach(function (x) {
        var b = el('button', x[0]); b.type = 'button'; b.setAttribute('aria-label', x[0] + ', Senator ' + d.name);
        b.addEventListener('click', function () { call(li, x[1]); }); o.appendChild(b);
      });
      li.appendChild(o);
    });
    count(); stick();
  }
  function call(li, give) {
    var d = DEAL[li.dataset.s], ok = give || Math.random() < 0.35, q = li.querySelector('blockquote'), next, line;
    if (voted) return;
    if (ok) yes++;
    if (give) { wrote++; line = el('li', d.rider, 'rider new'); riders.appendChild(line); }
    li.classList.add(ok ? 'aye' : 'no');
    q.className = 'said'; q.replaceChildren(el('mark', ok ? 'Yes.' : 'No.'), ' ' + (ok ? (party === 'R' && d.yesR) || d.yes : (party === 'R' && d.noR) || d.no));
    li.querySelector('.offers').remove(); count(); stick();
    tell(q.textContent + ' ' + yes + ' of the 50 votes you need.');
    next = $('#senators .offers button') || vote; next.focus({ preventScroll: true });
  }
  vote.addEventListener('click', function () {
    if (isBusy(vote)) return;
    if (voted) { startLaw(); $('#senators .offers button').focus(); return; }
    voted = true; busy(vote, true);
    $$('#senators .offers button').forEach(function (b) { b.disabled = true; });
    seats.forEach(function (c) { c.setAttribute('class', ''); });
    var i = 0;
    function done() {
      var pass = yes >= 50, pie = $('#senators [data-s=haskett]').classList.contains('aye'), st = $('#votestamp'), score = yes + ' to ' + (100 - yes);
      st.textContent = pass ? 'Passed' : 'Failed'; st.dataset.w = pass ? 'Under control' : 'Alarming';
      $('#votetext').textContent = pass
        ? 'Passed ' + score + '. The Vice President breaks the tie. You asked for one thing and signed for ' + WORD[wrote + 1] + '.' + (pie ? ' You also owe Senator Haskett a pie.' : '')
        : 'Failed ' + score + '. You were ' + WORD[50 - yes] + ' short.' + (pie ? ' You still owe Senator Haskett a pie.' : '');
      $('#law-result').hidden = false; if (!calm) { st.classList.remove('slam'); void st.offsetWidth; st.classList.add('slam'); }
      vote.textContent = 'Start over'; busy(vote, false);
      $('#score').textContent = $('#votetext').textContent; $('#score').hidden = false; tell($('#votetext').textContent); stick();
    }
    (function roll() {
      for (var n = calm ? 100 : 2; n-- && i < 100; i++) seats[i].setAttribute('class', i < yes ? 'aye' : 'nay');
      if (i < 100) setTimeout(roll, 24); else setTimeout(done, calm ? 0 : 300);
    })();
  });

  /* ---------- the press ---------- */
  $$('#tones li').forEach(function (li) {
    var s = li.querySelector('.ans'), b = el('button', undefined, 'ans'), back = li.querySelector('.back'), name = s.querySelector('small').textContent;
    b.type = 'button'; b.setAttribute('aria-pressed', 'false'); while (s.firstChild) b.appendChild(s.firstChild);
    s.replaceWith(b); back.hidden = true;
    b.addEventListener('click', function () {
      $$('#tones li').forEach(function (x) { var on = x === li; x.classList.toggle('picked', on); x.firstElementChild.setAttribute('aria-pressed', String(on)); x.querySelector('.back').hidden = !on; });
      $('#ontape').hidden = false; $('#tapeline').replaceChildren(row('Valecorp plant', { 'Straight answer': 'Answered', 'Spin it': 'Spun', 'Dodge it': 'Dodged', 'Hit back': 'Hit back' }[name]));
      tell(back.textContent); stick();
    });
  });

  /* ---------- the trailer ---------- */
  $('#film').addEventListener('click', function (e) {
    e.preventDefault();
    var a = this, v = el('video'), t = el('track'), p = a.querySelector('img');
    v.controls = true; v.playsInline = true; v.width = 1920; v.height = 1080; v.poster = p.currentSrc || p.src; v.src = a.getAttribute('href');
    t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = a.dataset.captions; t.default = true;
    v.appendChild(t); a.replaceWith(v); v.focus(); v.play();
  });

  /* ---------- the leaderboard: hidden until there is somebody on it. Names are players' own words: text only ---------- */
  fetch($('#leaderboard').dataset.src).then(function (r) { return r.ok ? r.json() : { top: [] }; }).then(function (d) {
    d.top.slice(0, 10).forEach(function (p) {
      var li = el('li'), name = el('b', p.name, /[^ -~]/.test(p.name) ? 'sys' : undefined);
      name.dir = 'auto'; name.title = p.name;
      li.append(el('span', p.place), name, el('small', p.difficulty), el('strong', p.score));
      $('#best').appendChild(li);
    });
    $('#leaderboard').hidden = !d.top.length;
  }).catch(function () {});

  /* ---------- the paper hangs until its last line has been on screen, above the Steam button ---------- */
  function stick() { var foot = 26 + $('.fixed').offsetHeight; $$('.onpaper').forEach(function (n) { n.style.setProperty('--st', Math.min(0, innerHeight - n.offsetHeight - foot) + 'px'); }); }
  var rz;
  addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { stick(); paint(ink, strokes); paint(ink2, strokes); }, 120); });
  addEventListener('load', stick); if (document.fonts) document.fonts.ready.then(stick);

  blank(); write(0); answers.replaceChildren(row('None yet.')); answers.firstChild.className = 'none';
  show('walt'); setParty(root.dataset.side === 'r' ? 'R' : 'D'); startLaw(); bill(); clear();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { var out = !es[0].isIntersecting; till.classList.toggle('away', out); root.classList.toggle('past', out); }, { rootMargin: '0px 0px -30% 0px' }).observe($('.rally'));
    new IntersectionObserver(function (es) { root.classList.toggle('last', es[0].isIntersecting); }, { threshold: 0.6 }).observe($('.huge'));
    new IntersectionObserver(function (es) { root.classList.toggle('inside', es[0].isIntersecting); }, { rootMargin: '-99% 0px 0px 0px' }).observe($('.ledger'));
    if (!calm) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          if (e.boundingClientRect.top > innerHeight * 0.45) { e.target.classList.add('print'); var s = e.target.querySelector('#stamp'); if (s) { s.classList.add('slam'); } }
        });
      }, { rootMargin: '0px 0px -14% 0px' });
      $$('.onpaper').forEach(function (n) { io.observe(n); });
    }
  }
  window.receiptReady = true;
})();
