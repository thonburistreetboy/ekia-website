const english = document.documentElement.lang === 'en';
// Keep bookmarked café sections working after the split.
const onDisk = location.protocol === 'file:';
const oldCafeSections = ['#menu-list','#highlights','#must','#bats','#vibe','#story','#visit','#food','#cafe','#season'];
if (document.body.classList.contains('home') && oldCafeSections.includes(location.hash)) {
  location.replace('ekia/' + (english ? 'en.html' : onDisk ? 'index.html' : '') + location.search + location.hash);
}
if (onDisk) {
  document.querySelectorAll('a[href]').forEach(link => {
    if (link.protocol === 'file:' && link.pathname.endsWith('/')) link.pathname += 'index.html';
  });
}
const drawer = document.querySelector('.drawer');
if (drawer) {
  function dismiss() { drawer.open = false; }
  document.addEventListener('click', e => {
    if (!drawer.contains(e.target) || e.target.closest('a')) dismiss();
  });
  document.addEventListener('focusin', e => {
    if (!drawer.contains(e.target)) dismiss();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.open) {
      dismiss();
      drawer.querySelector('summary').focus();
    }
  });
}

// Keep native controls until the inline player is ready.
const film = document.querySelector('#film');
if (film) {
  const video = film.querySelector('video');
  const cinema = film.querySelector('.cinema');
  const play = film.querySelector('.play');
  const sound = film.querySelector('.sound');
  const expand = film.querySelector('.expand');
  const seek = film.querySelector('input');

  let idle;
  function showControls() {
    clearTimeout(idle);
    cinema.classList.remove('idle');
    if (!video.paused) idle = setTimeout(() => cinema.classList.add('idle'), 2500);
  }
  for (const type of ['pointermove','pointerdown','focusin','keydown']) {
    cinema.addEventListener(type, showControls);
  }
  video.addEventListener('click', () => {
    if (video.paused) start();
    else video.pause();
  });
  function syncControls() {
    showControls();
    film.classList.toggle('playing', !video.paused);
    film.classList.toggle('audible', !video.muted);
    play.setAttribute('aria-label', video.ended ? (english ? 'Replay' : 'เล่นอีกครั้ง') : video.paused ? (english ? 'Play film' : 'เล่นวิดีโอ') : (english ? 'Pause' : 'หยุดชั่วคราว'));
    sound.setAttribute('aria-label', video.muted ? (english ? 'Unmute' : 'เปิดเสียง') : (english ? 'Mute' : 'ปิดเสียง'));
  }
  function start() {
    video.play().catch(syncControls);
  }
  play.onclick = () => video.paused ? start() : video.pause();
  sound.onclick = () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) start();
  };
  for (const event of ['pause','play','ended','volumechange']) video.addEventListener(event, syncControls);
  video.onloadedmetadata = () => { seek.max = video.duration; };
  video.ontimeupdate = () => {
    seek.value = video.currentTime;
    seek.style.setProperty('--played', (video.currentTime / seek.max * 100) + '%');
  };
  seek.oninput = () => { video.currentTime = Number(seek.value); };
  if (document.fullscreenEnabled) {
    expand.hidden = false;
    expand.onclick = () => {
      const action = document.fullscreenElement ? document.exitFullscreen() : cinema.requestFullscreen();
      action.catch(() => {});
    };
    document.addEventListener('fullscreenchange', () => {
      expand.setAttribute('aria-label', document.fullscreenElement ? (english ? 'Exit full screen' : 'ออกจากเต็มจอ') : (english ? 'Full screen' : 'ดูเต็มจอ'));
    });
  } else if (video.webkitEnterFullscreen) {
    expand.hidden = false;
    expand.onclick = () => video.webkitEnterFullscreen();
  }
  film.querySelector('.to-brands').onclick = () => video.pause();
  video.controls = false;
  film.querySelector('.film-controls').hidden = false;
  video.onerror = () => { cinema.hidden = true; };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement) video.pause();
    }).observe(video);
  }
  if ((!location.hash || location.hash === '#film') && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !navigator.connection?.saveData && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    start();
  }
}

// Keep deep links when switching languages, including café gallery albums.
const languageLink = document.querySelector('.language');
function updateLanguageLink() { languageLink.hash = location.hash; }
updateLanguageLink();
window.addEventListener('hashchange', updateLanguageLink);

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }
  }, {rootMargin: '0px 0px 45px 0px'});
  document.querySelectorAll('.landscape,.story>img,.brand-story figure,.meal,.card .ph,.visit-img,.story-img').forEach(node => {
    if (node.getBoundingClientRect().top > innerHeight) {
      node.classList.add('reveal');
      observer.observe(node);
    }
  });
}
