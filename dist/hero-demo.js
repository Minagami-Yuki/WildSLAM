export function mountHeroDemo() {
  const video = document.querySelector('#hero-demo');
  const button = document.querySelector('#hero-toggle');
  const film = document.querySelector('#hero-film');
  const fullscreen = document.querySelector('#hero-fullscreen');
  const policy = matchMedia('(min-width: 801px) and (prefers-reduced-motion: no-preference)');
  let visible = false;
  let userIntent = null;
  let broken = false;
  const wantsPlay = () => userIntent ?? (policy.matches && !navigator.connection?.saveData);
  const sync = () => {
    const playing = !video.paused;
    button.classList.toggle('is-playing', playing);
    const name = (playing ? 'Pause' : 'Play') + ' reconstruction';
    button.title = name;
    button.setAttribute('aria-label', name);
  };
  const update = () => {
    if (broken || !visible || document.hidden || !wantsPlay()) {
      video.pause();
      if (broken) video.classList.remove('is-ready');
      sync();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(sync);
  };
  button.addEventListener('click', () => { userIntent = video.paused; update(); });
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (film.requestFullscreen) await film.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    } catch { /* Retain the inline player if fullscreen is unavailable. */ }
  });
  video.addEventListener('playing', () => { video.classList.add('is-ready'); sync(); });
  video.addEventListener('pause', sync);
  document.addEventListener('fullscreenchange', () => {
    video.controls = document.fullscreenElement === film;
  });
  video.addEventListener('error', () => {
    broken = true;
    update();
    button.disabled = true;
    button.title = 'Video unavailable';
    button.setAttribute('aria-label', 'Video unavailable');
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); })
    .observe(video.closest('.hero'));
  policy.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
}
