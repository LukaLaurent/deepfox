var SB = globalThis.SB || (globalThis.SB = {});

Object.assign(SB.STR, {
  fs_on: ['Full screen', 'Plein écran'], fs_off: ['Exit full screen', 'Quitter le plein écran'], fs_back: ['Back to full screen', 'Revenir en plein écran'],
  fs_need: ['Deepfox needs the whole screen on a phone.', "Sur téléphone, Deepfox a besoin de tout l'écran."], fs_play: ['Play in full screen', 'Jouer en plein écran'], fs_web: ['Continue in the browser', 'Continuer dans le navigateur'],
  fs_ios: ['Add Deepfox to your Home Screen to play without the browser bars.', "Ajoute Deepfox à ton écran d'accueil pour jouer sans les barres du navigateur."],
  fs_s1: ['Tap Share', 'Touche Partager'], fs_s2: ['Choose Add to Home Screen', "Choisis Sur l'écran d'accueil"], fs_s3: ['Open Deepfox from your Home Screen', "Ouvre Deepfox depuis ton écran d'accueil"]
});

(function () {
  const F = {}, d = document, t = k => SB.t(k), mq = q => matchMedia(q).matches;
  const IC = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path class="fi" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="fo" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
  const SHARE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  const ADD = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const OPEN = '<img src="assets/icon.svg" alt="">';
  F.app = () => mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || navigator.standalone === true;
  F.api = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  F.ok = () => F.api() && !F.app();
  F.on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  F.phone = () => mq('(pointer: coarse)') && Math.min(screen.width, screen.height) < 600;
  F.ios = () => /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  F.was = false;
  F.enter = function () {
    const e = d.documentElement, r = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!r) return;
    const lock = () => { F.was = true; const o = screen.orientation; if (o && o.lock) o.lock(String(o.type).startsWith('portrait') ? 'portrait' : 'landscape').catch(() => { }); };
    try { const p = r.call(e, { navigationUI: 'hide' }); if (p && p.then) p.then(lock, () => { }); else lock(); } catch (x) { }
  };
  F.exit = function () {
    F.was = false;
    const x = d.exitFullscreen || d.webkitExitFullscreen;
    if (!x) return;
    try { const p = x.call(d); if (p && p.catch) p.catch(() => { }); } catch (e) { }
  };
  F.toggle = function () { if (SB.Audio) SB.Audio.play('tap'); if (F.on()) F.exit(); else F.enter(); };
  F.btn = (cls, extra) => F.ok() ? `<button class="ib fsbtn${cls ? ' ' + cls : ''}${F.on() ? ' on' : ''}" type="button" title="${t(F.on() ? 'fs_off' : 'fs_on')}" aria-label="${t(F.on() ? 'fs_off' : 'fs_on')}"${extra || ''}>${IC}</button>` : '';
  F.sync = function () {
    const on = F.on(), l = t(on ? 'fs_off' : 'fs_on');
    d.querySelectorAll('.fsbtn').forEach(b => { b.classList.toggle('on', on); b.title = l; b.setAttribute('aria-label', l); });
    const back = d.getElementById('fsback');
    if (back) { back.querySelector('span').textContent = t('fs_back'); back.classList.toggle('on', F.was && !on && F.phone() && d.body.classList.contains('live')); }
  };
  F.gate = function () {
    if (!F.phone() || F.app() || F.on()) return;
    const api = F.api();
    if (!api && !F.ios()) return;
    const g = d.createElement('div');
    g.id = 'fsgate';
    g.innerHTML = `<div class="fg"><img class="fl" src="assets/icon.svg" alt=""><h1>Deep<b>fox</b></h1>${api
      ? `<p>${t('fs_need')}</p><button class="btn pri big" type="button" data-g="fs">${IC}${t('fs_play')}</button>`
      : `<p>${t('fs_ios')}</p><ol><li>${SHARE}<span>${t('fs_s1')}</span></li><li>${ADD}<span>${t('fs_s2')}</span></li><li>${OPEN}<span>${t('fs_s3')}</span></li></ol>`}<button class="fw" type="button" data-g="web">${t('fs_web')}</button></div>`;
    d.body.appendChild(g);
    g.addEventListener('click', e => {
      const b = e.target.closest('[data-g]');
      if (!b) return;
      if (b.dataset.g === 'fs') F.enter();
      g.remove();
      if (SB.App && SB.App.begin) SB.App.begin();
    });
    const f = g.querySelector('[data-g]'); if (f) f.focus({ preventScroll: true });
  };
  d.addEventListener('click', e => {
    if (e.target.closest('.fsbtn')) F.toggle();
    else if (e.target.closest('#fsback')) { if (SB.Audio) SB.Audio.play('tap'); F.enter(); }
  });
  d.addEventListener('fullscreenchange', F.sync);
  d.addEventListener('webkitfullscreenchange', F.sync);
  const title = d.getElementById('title');
  if (title) title.insertAdjacentHTML('beforeend', F.btn('tfs'));
  d.body.insertAdjacentHTML('beforeend', `<button id="fsback" type="button">${IC}<span>${t('fs_back')}</span></button>`);
  SB.Fs = F;
})();
