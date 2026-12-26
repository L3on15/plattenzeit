// Plattenzeit: Das Handy des Spielleiters hält den Spielstand, alle anderen zeigen ihn an und schicken Eingaben.
const app = document.getElementById('app');
const PREFIX = 'plattenzeit-';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const on = (sel, fn) => app.querySelectorAll(sel).forEach(e => e.addEventListener('click', () => fn(e)));
const myId = sessionStorage.pzId ||= Math.random().toString(36).slice(2, 10);
const invited = (new URLSearchParams(location.search).get('raum') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

let yearGuess = '', peer, conn, isHost = false, code = '', S = null, V = null, pick = null, pickTurn = 0, notice = '', bag = [];
// Zieht aus der gewählten Kategorie, möglichst keinen Song, der schon in einem Zeitstrahl liegt
const draw = () => {
  if (!bag.length) {
    const chosen = songPool(S.cats || []), pool = chosen.length ? chosen : SONGS, used = new Set(S.players.flatMap(p => (p.line || []).map(x => x.t)));
    const fresh = pool.filter(x => !used.has(x.t));
    bag = (fresh.length ? fresh : pool).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  return bag.pop();
};
const player = id => S.players.find(p => p.id === id);

/* ---------- Spielleiter ---------- */
function host(name, tries = 0) {
  isHost = true;
  code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join('');
  wait('Raum wird geöffnet …');
  peer = new Peer(PREFIX + code);
  peer.on('open', () => {
    if (!S) S = { phase: 'lobby', goal: 8, cats: store('cats') || [], wide: store('katalog') ?? false, turn: 0, players: [{ id: myId, name, online: true, line: [], coins: 2 }] };
    send();
  });
  peer.on('connection', c => {
    c.on('data', m => {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'join') return join(c, m);
      if (c.pid) act(c.pid, m);
    });
    c.on('close', () => { const p = S && player(c.pid); if (p && p.conn === c) { p.online = false; send(); } });
  });
  peer.on('disconnected', () => !peer.destroyed && setTimeout(() => !peer.destroyed && peer.reconnect(), 1500));
  peer.on('error', e => {
    if (S) return;
    if (e.type === 'unavailable-id' && tries < 5) { peer.destroy(); host(name, tries + 1); }
    else home('Keine Verbindung. Bitte Internet prüfen.');
  });
}

// Alleine: kein Raum, 3 Leben
function solo(name) {
  isHost = true; code = '';
  S = { solo: true, phase: 'lobby', goal: 8, cats: store('cats') || [], wide: store('katalog') ?? false, turn: 0, players: [{ id: myId, name, online: true, line: [], coins: 2 }] };
  send();
}

// Mehrere an einem Handy: kein Raum, das Handy wird weitergegeben
function local() {
  isHost = true; code = '';
  S = { local: true, phase: 'lobby', goal: 8, cats: store('cats') || [], wide: store('katalog') ?? false, turn: 0, players: [] };
  (store('names') || []).forEach(addPlayer);
  send();
}
function addPlayer(name) {
  const n = String(name).trim().slice(0, 18);
  if (!n || S.players.length >= 12) return;
  S.players.push({ id: 'l' + (S.seq = (S.seq || 0) + 1), name: n, online: true, line: [], coins: 2 });
  store('names', S.players.map(p => p.name));
}

function join(c, m) {
  const id = String(m.id).slice(0, 20);
  if (id === myId) return;
  let p = player(id);
  if (!p) {
    if (S.players.length >= 12) return c.send({ t: 'full' });
    S.players.push(p = { id, line: S.phase === 'lobby' ? [] : [draw()], coins: 2 });
  }
  Object.assign(p, { name: String(m.name).trim().slice(0, 18) || 'Gast', online: true, conn: c });
  c.pid = id;
  send();
}

function start() {
  if (!S.solo && !S.goal) S.goal = 8;
  S.turn = 0; S.winner = null; S.over = false; S.lives = 3; bag = [];
  S.players = S.players.filter(p => p.online);
  for (const p of S.players) { p.line = [draw()]; p.coins = 2; }
  S.active = null;
  nextTurn();
}

function nextTurn() {
  let i = S.players.findIndex(p => p.id === S.active);
  for (let n = 0; n < S.players.length; n++) { i = (i + 1) % S.players.length; if (S.players[i].online) break; }
  Object.assign(S, { phase: 'listen', active: S.players[i].id, turn: S.turn + 1, hit: null, bonus: false });
  nextSong();
}

async function nextSong(tries = 0) {
  const job = S.job = (S.job || 0) + 1;
  let song = S.wide ? null : draw();
  spPause();
  Object.assign(S, { song, uri: null, status: 'load', error: '' });
  send();
  try {
    song ||= await randomSong(S.cats, new Set(S.players.flatMap(p => p.line.map(x => x.t)).concat(S.played ||= []))) || draw();
    const uri = song.uri || await spFind(song);
    if (S.job !== job) return;
    S.played?.push(song.t);
    Object.assign(S, { song, uri, status: 'ready' });
  } catch (e) {
    if (S.job !== job) return;
    if (e.message === 'Song nicht gefunden' && tries < 3) return nextSong(tries + 1);
    Object.assign(S, { status: 'fail', error: e.message });
  }
  send();
}

// Eingaben der Person, die am Zug ist
function act(id, m) {
  if (S.phase !== 'listen' || id !== S.active || m.turn !== S.turn || S.status !== 'ready') return;
  const p = player(id);
  if (m.t === 'swap' && p.coins > 0) { p.coins--; return nextSong(); }
  if (m.t !== 'place') return;
  const i = Math.max(0, Math.min(p.line.length, m.i | 0)), y = S.song.y;
  S.exact = m.year === y;
  if (S.exact) p.coins++;
  S.hit = (i === 0 || p.line[i - 1].y <= y) && (i === p.line.length || y <= p.line[i].y);
  if (S.hit) p.line.splice(i, 0, S.song);
  if (S.goal && p.line.length >= S.goal) S.winner = id;
  if (S.solo) {
    if (!S.hit && --S.lives <= 0) S.over = true;
    const key = S.goal ? 'best' : 'best-endless';
    store(key, Math.max(store(key) || 0, p.line.length));
  }
  S.phase = 'result';
  send();
}

// Titel und Jahr verlassen das Spielleiter-Handy erst bei der Auflösung
function send() {
  const { local, wide, cats, exact, solo, lives, over, phase, goal, turn, active, status, error, hit, bonus, winner } = S;
  const view = { local, wide, cats, exact, solo, lives, over, phase, goal, turn, active, status, error, hit, bonus, winner, song: phase === 'result' ? S.song : null,
    players: S.players.map(({ id, name, online, line, coins }) => ({ id, name, online, line, coins })) };
  for (const p of S.players) if (p.conn?.open && p.online) p.conn.send({ t: 'state', v: view });
  V = view; render();
}

/* ---------- Mitspieler ---------- */
let retry, attempts = 0;
function joinRoom(name, room) {
  isHost = false; code = room; attempts = 0;
  wait('Verbinde …');
  peer = new Peer();
  const connect = () => {
    clearTimeout(retry);
    if (conn?.open || peer.destroyed) return;
    conn?.close();
    const c = conn = peer.connect(PREFIX + code, { reliable: true });
    c.on('open', () => { attempts = 0; c.send({ t: 'join', id: myId, name }); });
    c.on('data', m => { if (m.t === 'full') return home('Der Raum ist voll.'); if (m.t === 'state') { V = m.v; render(); } });
    c.on('close', () => c === conn && again());
    retry = setTimeout(() => !c.open && again(), 8000);
  };
  const again = () => {
    clearTimeout(retry);
    if (++attempts > 5) return home('Raum nicht erreichbar. Stimmt der Code?');
    wait('Verbindung weg – neuer Versuch …');
    retry = setTimeout(() => { conn?.close(); conn = null; connect(); }, 2000);
  };
  peer.on('open', connect);
  peer.on('error', e => e.type === 'peer-unavailable' ? again() : !V && home('Keine Verbindung. Bitte Internet prüfen.'));
}

const input = m => { m.turn = V.turn; isHost ? act(S.local ? S.active : myId, m) : conn?.open && conn.send(m); };

/* ---------- Anzeige ---------- */
function wait(text) {
  app.innerHTML = `<h1>Plattenzeit</h1><div class="panel center">${esc(text)}</div><button class="link" id="cancel">Abbrechen</button>`;
  on('#cancel', () => home());
}

function home(message = '') {
  clearTimeout(retry);
  const old = peer; peer = conn = S = V = null; isHost = false; old?.destroy();
  const linked = !!store('token');
  app.innerHTML = `<h1>Plattenzeit</h1><p class="mute">Song hören, Jahr schätzen, Zeitstrahl bauen.</p>
    ${message ? `<div class="panel alert" role="alert">${esc(message)}</div>` : ''}
    <div class="panel"><input id="name" maxlength="18" placeholder="Dein Name" value="${esc(store('name') || '')}" autocomplete="off">
      <input id="code" maxlength="4" placeholder="Raumcode" value="${invited}" autocapitalize="characters" autocomplete="off">
      <button class="main" id="join">Mitspielen</button></div>
    ${invited ? '' : `<div class="panel"><h3>Alleine spielen oder leiten</h3>
      ${linked ? '<button class="main" id="solo">Alleine spielen</button><button id="local">Mehrere an einem Handy</button><button class="hot" id="host">Jeder mit eigenem Handy</button><button class="link" id="unlink">Spotify trennen</button>'
      : `<p class="mute">Dafür brauchst du Spotify Premium.</p>
        ${SPOTIFY_ID ? '' : `<input id="client" placeholder="Spotify Client-ID" value="${esc(clientId())}" autocomplete="off" autocapitalize="off">
        <p class="mute">Redirect-URI für das Spotify-Dashboard:<br>${esc(redirectUri())}</p>`}
        <button class="hot" id="login">Mit Spotify verbinden</button>`}</div>`}`;
  const el = id => document.getElementById(id);
  const name = () => { const n = el('name').value.trim(); store('name', n); if (!n) el('name').focus(); return n; };
  on('#join', () => { const n = name(), c = el('code').value.toUpperCase().trim(); if (!n) return; if (c.length !== 4) return el('code').focus(); joinRoom(n, c); });
  on('#solo', () => solo(name() || 'Du'));
  on('#local', local);
  on('#host', () => { const n = name(); if (n) host(n); });
  on('#login', () => { if (el('client')) store('client', el('client').value.trim()); if (!clientId()) return el('client').focus(); name(); spLogin(); });
  on('#unlink', () => { store('token', null); home(); });
}

const scores = () => `<div class="panel"><h3>Dabei (${V.players.length})</h3><ul class="players">${V.players.map(p => `<li class="${p.online ? '' : 'off'}">
  <span>${esc(p.name)}${p.id === myId ? ' (du)' : ''}</span>${V.phase === 'lobby' ? '' : `<span class="mute">${p.coins} Münzen</span><b>${p.line.length}</b>`}</li>`).join('')}</ul></div>`;

// Wer nach der aktiven Person dran ist
const nextName = () => V.players[(V.players.findIndex(p => p.id === V.active) + 1) % V.players.length].name;

function render() {
  if (V.phase === 'lobby') return lobby();
  if (pickTurn !== V.turn) { pick = null; yearGuess = ''; pickTurn = V.turn; }
  const p = V.players.find(x => x.id === V.active), mine = V.local || V.active === myId, name = esc(p.name);
  const open = mine && V.phase === 'listen' && V.status === 'ready';
  // Die Liste ist intern aufsteigend, angezeigt wird sie umgekehrt: neu oben, alt unten.
  // Lücke i liegt zwischen Karte i-1 (älter, darunter) und Karte i (neuer, darüber).
  const slot = i => open ? `<button class="slot ${pick === i ? 'on' : ''}" data-slot="${i}">${pick === i ? '✓ Hierhin' : i === p.line.length ? '▲ Neuer' : i === 0 ? '▼ Älter' : 'Dazwischen'}</button>` : '';
  const card = s => `<div class="card ${s.t === V.song?.t ? 'new' : ''}"><b>${s.y}</b><span>${esc(s.t)}<small>${esc(s.a)}</small></span></div>`;
  const timeline = () => slot(p.line.length) + p.line.map((s, i) => card(s) + slot(i)).reverse().join('');
  const status = { load: 'Platte wird aufgelegt …', ready: mine ? 'Hör hin und tippe auf die passende Lücke.' : `${name} hört und überlegt.`, fail: esc(V.error) }[V.status];
  app.innerHTML = `
    <p class="mute">${V.goal ? `Ziel: ${V.goal} Karten` : `Unendlich · ${p.line.length} ${p.line.length === 1 ? 'Karte' : 'Karten'}`} · ${V.solo ? `Leben: ${'♥'.repeat(V.lives) || '0'}` : V.local ? 'ein Handy' : `Raum ${code}`}</p>
    <div class="panel center"><h2>${V.over ? `Vorbei – ${p.line.length} ${p.line.length === 1 ? 'Karte' : 'Karten'}` : V.winner ? (V.solo ? 'Geschafft!' : `${name} gewinnt!`) : mine && !V.local ? 'Du bist dran' : `${name} ist dran`}</h2>
      ${V.phase === 'listen' ? `<div class="vinyl" aria-hidden="true"></div><p>${status}</p>`
      : `<p>${V.hit ? 'Richtig einsortiert!' : 'Leider daneben.'}</p><div class="year">${V.song.y}</div><p><b>${esc(V.song.t)}</b><br>${esc(V.song.a)}</p>${V.exact ? '<p>Jahr exakt getroffen: +1 Münze</p>' : ''}`}
      ${isHost && V.phase === 'listen' ? `<button class="hot" id="play" ${V.status === 'ready' ? '' : 'disabled'}>Song abspielen</button>` : ''}</div>
    <div class="panel"><h3>${mine && !V.local ? 'Dein Zeitstrahl' : `Zeitstrahl von ${name}`}</h3>${open ? '' : '<p class="mute">Oben neu, unten alt</p>'}${timeline()}
      ${open ? `<input id="year" inputmode="numeric" maxlength="4" placeholder="Jahr genau wissen? (+1 Münze)" value="${yearGuess}" autocomplete="off"><button class="main" id="ok" ${pick === null ? 'disabled' : ''}>Festlegen</button><button id="swap" ${p.coins ? '' : 'disabled'}>Anderer Song (1 Münze)</button>` : ''}</div>
    ${scores()}
    ${isHost ? `${V.phase === 'result' && !V.bonus && !V.winner && !V.over ? '<button id="bonus">Titel und Interpret gewusst: +1 Münze</button>' : ''}
      ${V.winner || V.over ? '<button class="main" id="end">Nochmal spielen</button>'
      : `${V.solo && V.phase !== 'result' && V.status !== 'fail' ? '' : `<button class="${V.phase === 'result' ? 'main' : ''}" id="next">${V.phase === 'result' ? (V.local ? `Weiter: Handy an ${esc(nextName())}` : 'Nächster Zug') : 'Anderer Versuch'}</button>`}<button class="link" id="end">Spiel beenden</button>`}` : ''}`;
  on('[data-slot]', e => { pick = +e.dataset.slot; render(); });
  on('#ok', () => input({ t: 'place', i: pick, year: +yearGuess }));
  document.getElementById('year')?.addEventListener('input', e => { yearGuess = e.target.value = e.target.value.replace(/\D/g, ''); });
  on('#swap', () => input({ t: 'swap' }));
  on('#play', e => spPlay(S.uri).then(() => e.textContent = 'Nochmal von vorn', x => alert(x.message)));
  on('#bonus', () => { S.bonus = true; player(S.active).coins++; send(); });
  on('#next', nextTurn);
  on('#end', () => { if (!V.winner && !V.over && !confirm('Spiel wirklich beenden?')) return; spPause(); S.job++; S.phase = 'lobby'; S.winner = null; send(); });
}

const MIN_SONGS = 12;
const catPanel = () => {
  const n = songPool(V.cats).length, chip = ([id, label]) => `<button data-cat="${id}" class="${V.cats.includes(id) ? 'on' : ''}">${label}</button>`;
  return `<div class="panel"><h3>Musik</h3><div class="row"><button data-wide="" class="${V.wide ? '' : 'on'}">Bekannte Hits</button><button data-wide="1" class="${V.wide ? 'on' : ''}">Ganz Spotify</button></div>
    <p class="mute">Nichts gewählt = alles.</p>
    <div class="chips">${Object.entries(DECADES).map(([k, v]) => chip([k, v[0]])).join('')}</div>
    <div class="chips">${Object.entries(GENRES).map(chip).join('')}</div>
    ${V.wide ? '' : `<p class="mute">${n} Songs${n < MIN_SONGS ? ' – zu wenige, bitte mehr auswählen' : ''}</p>`}</div>`;
};
const tooFew = () => !V.wide && songPool(V.cats).length < MIN_SONGS;
const bindCats = () => on('[data-wide]', e => { S.wide = !!e.dataset.wide; store('katalog', S.wide); send(); }) || on('[data-cat]', e => {
  const c = e.dataset.cat;
  S.cats = S.cats.includes(c) ? S.cats.filter(x => x !== c) : [...S.cats, c];
  store('cats', S.cats); send();
});

function lobby() {
  if (V.local) {
    app.innerHTML = `<h1>Plattenzeit</h1><p class="mute">Alle an einem Handy: reihum spielen und weitergeben.</p>
      <div class="panel"><h3>Wer spielt mit? (${V.players.length})</h3>
        <ul class="players">${V.players.map(p => `<li><span>${esc(p.name)}</span><button class="small" data-remove="${p.id}" aria-label="${esc(p.name)} entfernen">✕</button></li>`).join('')}</ul>
        <input id="who" maxlength="18" placeholder="Name" autocomplete="off"><button id="add">Hinzufügen</button></div>
      <div class="panel"><h3>Wer zuerst so viele Karten hat, gewinnt</h3><div class="row">${[5, 8, 10].map(n => `<button data-goal="${n}" class="${V.goal === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${catPanel()}
      <button class="main" id="start" ${V.players.length < 2 || tooFew() ? 'disabled' : ''}>${V.players.length < 2 ? 'Mindestens 2 Namen eintragen' : 'Spiel starten'}</button>
      <button class="link" id="back">Zurück</button>`;
    const who = document.getElementById('who');
    const add = () => { if (!who.value.trim()) return who.focus(); addPlayer(who.value); send(); document.getElementById('who').focus(); };
    on('#add', add);
    who.addEventListener('keydown', e => e.key === 'Enter' && add());
    on('[data-remove]', e => { S.players = S.players.filter(p => p.id !== e.dataset.remove); store('names', S.players.map(p => p.name)); send(); });
    on('[data-goal]', e => { S.goal = +e.dataset.goal; send(); });
    bindCats();
    on('#start', start);
    on('#back', () => home());
    return;
  }
  if (V.solo) {
    app.innerHTML = `<h1>Plattenzeit</h1><p class="mute">Solo: 3 Leben. Bestleistung unendlich: ${store('best-endless') || 0} Karten.</p>
      <div class="panel"><h3>Ziel (∞ = bis die Leben weg sind)</h3><div class="row">${[5, 10, 15, 0].map(n => `<button data-goal="${n}" class="${V.goal === n ? 'on' : ''}">${n || '∞'}</button>`).join('')}</div></div>
      ${catPanel()}
      <button class="main" id="start" ${tooFew() ? 'disabled' : ''}>Spiel starten</button><button class="link" id="back">Zurück</button>`;
    on('[data-goal]', e => { S.goal = +e.dataset.goal; send(); });
    on('#start', start);
    on('#back', () => home());
    bindCats();
    return;
  }
  const url = `${redirectUri()}?raum=${code}`;
  let invite = '';
  if (isHost) { const q = qrcode(0, 'M'); q.addData(url); q.make(); invite = `<div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}</div><button id="share">Einladungslink teilen</button>`; }
  app.innerHTML = `<h1>Plattenzeit</h1><div class="panel center"><div class="code">${code}</div>${invite || '<p class="mute">Du bist dabei. Gleich geht’s los.</p>'}</div>
    ${scores()}
    ${isHost ? `<div class="panel"><h3>Wer zuerst so viele Karten hat, gewinnt</h3><div class="row">${[5, 8, 10].map(n => `<button data-goal="${n}" class="${V.goal === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${catPanel()}
      <button class="main" id="start" ${V.players.length < 2 || tooFew() ? 'disabled' : ''}>${V.players.length < 2 ? 'Warte auf Mitspieler …' : 'Spiel starten'}</button>
      ${V.players.length < 2 ? '<button class="hot" id="alone">Alleine spielen</button>' : ''}
      <button class="link" id="leave">Zurück zur Startseite</button>
      <p class="mute center">Lass diese Seite offen. Die Musik läuft über deine Spotify-App.</p>` : ''}`;
  on('[data-goal]', e => { S.goal = +e.dataset.goal; send(); });
  bindCats();
  on('#start', start);
  on('#alone', () => { const n = V.players[0].name; home(); solo(n); });
  on('#leave', () => { if (V.players.length < 2 || confirm('Raum wirklich schließen?')) home(); });
  on('#share', e => navigator.share ? navigator.share({ title: 'Plattenzeit', url }).catch(() => {}) : navigator.clipboard?.writeText(url).then(() => e.textContent = 'Link kopiert'));
}

addEventListener('beforeunload', e => { if (isHost && S && S.phase !== 'lobby') e.preventDefault(); });
home();
spReturn().then(message => message && home(message));
