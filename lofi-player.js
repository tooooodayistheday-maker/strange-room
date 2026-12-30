(() => {
  const actions = document.querySelector('.actions');
  if (!actions || document.querySelector('#lofi-track') || !location.pathname.endsWith('/level-019.html')) return;
  const music = document.createElement('audio');
  music.id = 'lofi-track';
  music.preload = 'none';
  music.loop = true;
  music.volume = 0.45;
  music.src = 'assets/year-end-lofi.mp3';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'lofi-toggle';
  toggle.setAttribute('aria-controls', music.id);
  const refresh = () => {
    toggle.textContent = music.paused ? '▶ Lo-fi' : 'Ⅱ Lo-fi';
    toggle.setAttribute('aria-label', music.paused ? '播放 Lo-fi 配樂' : '暫停 Lo-fi 配樂');
    toggle.setAttribute('aria-pressed', String(!music.paused));
  };
  music.addEventListener('playing', refresh);
  music.addEventListener('pause', refresh);
  toggle.addEventListener('click', async () => {
    if (!music.paused) return music.pause();
    try { await music.play(); }
    catch (err) {
      if (err.name === 'AbortError') return;
      toggle.textContent = '重試 ♪';
      toggle.setAttribute('aria-label','配樂暫時無法播放，按一下重試');
      toggle.setAttribute('aria-pressed','false');
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) music.pause(); });
  window.addEventListener('pagehide', () => music.pause());
  refresh();
  const style = document.createElement('style');
  style.textContent = `
    #lofi-toggle { color: #ffe6bb; border-color: #c7a67c; min-height:44px; }
    #lofi-toggle[aria-pressed="true"] { color:#251832; background:#ffd598; }
    @media (max-width:700px) {
      body .toolbar .actions { display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px }
      body .toolbar .actions button { font-size:clamp(12px,3.5vw,15px);padding-inline:1px; }
    }`;
  document.head.append(style);
  document.body.append(music);
  actions.prepend(toggle);
})();
