'use strict';
(() => {
  const hero = document.querySelector('#explore');
  const film = document.querySelector('#horizon');
  const portrait = matchMedia('(max-aspect-ratio: 3/4)');
  const motion = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let visible = false;
  const slowLink = ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
  // Pick once per orientation to avoid reloading the video as the window resizes.
  function videoSource() {
    if (portrait.matches) return film.dataset.tall;
    const pixels = hero.clientWidth * Math.min(devicePixelRatio, 2);
    if (slowLink || pixels <= 1700) return film.dataset.small || film.dataset.wide;
    return pixels > 3000 && film.dataset.ultra ? film.dataset.ultra : film.dataset.wide;
  }
  // Load only the chosen aspect ratio. Leave the poster in place under
  // reduced motion, data saver or browser playback restrictions.
  let format = '', playback = 0;
  function updateFilm(){
    const request = ++playback;
    if(!visible || document.hidden) {
      film.pause();
      return;
    }
    const next = portrait.matches ? 'Tall' : 'Wide';
    if(next !== format){
      format = next;
      film.poster = film.dataset['poster' + format];
      film.pause();
      film.removeAttribute('src');
      film.load();
    }
    if(paused){film.pause();return}
    if(!film.hasAttribute('src')) film.src = videoSource();
    film.muted = true;
    film.play().catch(error => {
      if(request !== playback || error.name === 'AbortError') return;
      paused = true;
      sync();
    });
  }
  function sync(){
    updateFilm();
    hero.classList.toggle('paused',paused);
    motion.title=paused?'Play animation':'Pause animation';
    motion.setAttribute('aria-label',motion.title);
  }
  motion.onclick = () => { paused = !paused; sync(); };
  reduced.onchange = () => { paused = reduced.matches; sync(); };
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.1;
    sync();
  }, {threshold: [0, 0.1]}).observe(hero);
  portrait.onchange = sync;
  sync();
})();
