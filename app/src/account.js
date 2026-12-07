(function () {
  const me = document.currentScript.dataset, KEY = me.game + '.save', ACC = me.game + '.account', TAB = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
  const FR = (navigator.language || 'en').startsWith('fr'), tr = (a, b) => FR ? b : a;
  let local = false, uid = '', rev = 0, data = null, dirty = false, busy = false, closed = false, timer = 0;
  const NF = window.NF = { user: null, get: () => data };
  const api = (method, path, body, keepalive) => fetch('/api/' + path, { method, keepalive: !!keepalive, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const cache = () => { try { localStorage.setItem(ACC, JSON.stringify({ uid, rev, dirty, data })); } catch (e) { } };
  const later = ms => { if (!timer) timer = setTimeout(() => { timer = 0; push(); }, ms); };

  async function push(leaving) {
    if (local || closed || busy || !dirty) return;
    busy = true;
    const sent = data;
    try {
      const r = await api('PUT', 'save', { tab: TAB, data: sent }, leaving && sent.length < 20000);
      if (closed) return;
      if (r.status === 409) { closed = true; const j = await r.json().catch(() => ({})); return j.error === 'reset' ? leave() : screen('elsewhere'); }
      if (r.status === 401) { closed = true; return location.reload(); }
      if (!r.ok) throw 0;
      rev = (await r.json()).rev; dirty = data !== sent; cache();
      if (dirty) later(8000);
    } catch (e) { later(15000); } finally { busy = false; }
  }
  NF.set = v => {
    if (closed || v === data) return;
    data = v;
    if (local) { try { localStorage.setItem(KEY, v); } catch (e) { } return; }
    dirty = true; cache(); later(8000);
  };
  NF.store = { getItem: () => data, setItem: (k, v) => NF.set(v) };
  const leave = () => { closed = true; clearTimeout(timer); try { localStorage.removeItem(ACC); } catch (e) { } location.reload(); };
  const act = async fn => { try { const r = await fn(); if (!r.ok) throw 0; leave(); } catch (e) { screen('error'); } };
  NF.reset = () => { closed = true; if (local) { localStorage.removeItem(KEY); return location.reload(); } return act(() => api('PUT', 'save', { tab: TAB, data: null })); };
  NF.logout = async () => { await push(); closed = true; return act(() => api('POST', 'logout')); };
  NF.remove = () => { closed = true; return act(() => api('DELETE', 'account')); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) push(true); else ping(); });
  addEventListener('pagehide', () => push(true));

  NF.admin = async body => { const r = await api('POST', 'admin', body); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'error'); return j; };
  NF.resetSeen = () => api('POST', 'resetseen', {}).catch(() => { });
  async function ping() {
    if (local || closed || document.hidden) return;
    try {
      const r = await api('POST', 'ping', { tab: TAB, ack: !dirty && !busy && NF.ack ? NF.ack() : 0 });
      if (!r.ok || closed) return;
      const j = await r.json();
      if (j.reset) return leave();
      if (j.grants && j.grants.length && NF.onGrants) NF.onGrants(j.grants);
    } catch (e) { }
  }

  let box;
  function screen(kind) {
    if (box) box.remove();
    box = document.createElement('div'); box.id = 'acc'; box.setAttribute('role', 'dialog');
    const T = {
      login: [tr('Sign in to play', 'Connexion'), tr('Your progress follows you on every device.', 'La progression vous suit sur tous vos appareils.')],
      elsewhere: [tr('Game open elsewhere', 'Partie ouverte ailleurs'), tr('It is now running in another tab or device.', 'Elle tourne dans un autre onglet ou appareil.'), tr('Play here', 'Jouer ici')],
      error: [tr('Connection lost', 'Connexion perdue'), tr('The server did not answer.', "Le serveur n'a pas répondu."), tr('Try again', 'Réessayer')]
    }[kind];
    box.innerHTML = `<div><img src="assets/${kind === 'login' ? 'icon' : 'nova-icon'}.svg" alt=""><h2>${T[0]}</h2><p>${T[1]}</p>${kind === 'login' ? `<div id="gsi"></div><a href="https://novafox.fr/privacy/" target="_blank" rel="noopener">${tr('Privacy', 'Confidentialité')}</a>` : `<button type="button">${T[2]}</button>`}</div>`;
    document.body.append(box);
    const b = box.querySelector('button'); if (b) { b.onclick = () => location.reload(); b.focus(); }
    if (kind === 'login') google();
  }
  function google() {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client';
    s.onerror = () => screen('error');
    s.onload = () => {
      window.google.accounts.id.initialize({ client_id: me.client, callback: async c => { try { const r = await api('POST', 'login', { credential: c.credential }); if (!r.ok) throw 0; location.reload(); } catch (e) { screen('error'); } } });
      window.google.accounts.id.renderButton(document.getElementById('gsi'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', locale: tr('en', 'fr') });
    };
    document.head.append(s);
  }
  function run() { const s = document.createElement('script'); s.src = me.main; document.body.append(s); }

  (async () => {
    const dev = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    let r;
    try { r = await api('POST', 'start', { tab: TAB }); } catch (e) { }
    if (dev && (!r || r.status === 404)) { local = true; try { data = localStorage.getItem(KEY); } catch (e) { } return run(); }
    if (r && r.status === 401) return screen('login');
    if (!r || !r.ok) return screen('error');
    let j; try { j = await r.json(); } catch (e) { return screen('error'); }
    uid = j.id; rev = j.rev; data = j.data; NF.user = { name: j.name, admin: !!j.admin }; NF.grants = j.grants || []; NF.wasReset = !!j.reset;
    try { const c = JSON.parse(localStorage.getItem(ACC)); if (c && c.dirty && c.uid === uid && c.rev === rev) { data = c.data; dirty = true; later(2000); } } catch (e) { }
    cache(); run(); setInterval(ping, 25000);
  })();
})();
