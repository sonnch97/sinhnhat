(() => {
  'use strict';
  const root = document.documentElement;
  const film = document.querySelector('#opening-film');
  const skip = document.querySelector('#opening-skip');
  const replay = document.querySelector('#opening-replay');
  const resume = document.querySelector('#opening-play');
  const caption = document.querySelector('#opening-caption');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'idle';
  let locked = [];
  const cues = [[0,'Có một lời nhắn đang trôi tới…'],[4.5,'Sóng đưa chiếc chai vào bờ.'],[6.3,'Một cô gái trông thấy nó.'],[9.1,'Trong chai có một cuộn thư nhỏ…'],[11,'Cùng mở ra nhé ♡']];
  function end() {
    if (!root.classList.contains('opening-pending')) return;
    state = 'done';
    film.pause();
    root.classList.remove('opening-pending');
    for (const [el, previous] of locked) el.inert = previous;
    locked = [];
    const hero = document.querySelector('#hero-title');
    hero.tabIndex = -1;
    hero.focus({preventScroll:true});
    document.dispatchEvent(new Event('birthday:opening-end'));
  }
  function startPlayback() {
    state = 'playing';
    resume.hidden = true;
    film.play().catch(error => {
      if (state !== 'playing' || error.name === 'AbortError') return;
      if (film.error) return end();
      state = 'waiting';
      resume.hidden = false;
    });
  }
  function open() {
    if (window.top !== window.self || ['playing','reduced','waiting'].includes(state)) return;
    window.BirthdayStudio?.stopJourney?.();
    window.BirthdayStory?.go('hero',{source:'opening',focus:false,history:'replace'});
    root.classList.add('opening-pending');
    locked = Array.from(document.querySelectorAll('.site-header,#main,#story-navigation'),el=>[el,el.inert]);
    for (const [el] of locked) el.inert = true;
    if (!film.src) film.src = film.dataset.src;
    film.currentTime = 0;
    skip.focus({preventScroll:true});
    caption.textContent = cues[0][1];
    resume.hidden = true;
    if (reduce.matches) {
      state = 'reduced';
      film.preload = 'auto';
      if (film.readyState >= 1) film.currentTime = Math.max(0,film.duration - 1);
      caption.textContent = 'Một chai thư đã cập bờ.';
      skip.textContent = 'Mở món quà';
    } else {
      skip.textContent = 'Bỏ qua đoạn mở đầu';
      startPlayback();
    }
    document.dispatchEvent(new Event('birthday:opening-start'));
  }
  film.addEventListener('loadedmetadata',()=>{ if (state === 'reduced') film.currentTime = Math.max(0,film.duration - 1); });
  film.addEventListener('ended',end);
  film.addEventListener('error',end);
  film.addEventListener('timeupdate',()=>{
    if (state !== 'playing') return;
    const cue = cues.filter(([time])=>time<=film.currentTime).pop()[1];
    if (cue !== caption.textContent) caption.textContent = cue;
  });
  document.addEventListener('visibilitychange',()=>{
    if (state === 'playing') document.hidden ? film.pause() : startPlayback();
  });
  reduce.addEventListener('change',()=>{ if (reduce.matches && state === 'playing') end(); });
  skip.onclick = end;
  resume.onclick = startPlayback;
  replay.onclick = open;
  replay.hidden = window.top !== window.self;
  document.addEventListener('keydown',event=>{
    if (!root.classList.contains('opening-pending')) return;
    if (['Escape','ArrowLeft','ArrowRight','Tab'].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === 'Escape') end();
      if (event.key === 'Tab') (document.activeElement===skip && !resume.hidden ? resume : skip).focus();
    }
  },true);
  window.addEventListener('birthday:scene-change',event=>{ if(event.detail?.id !== 'hero') end(); });
  window.BirthdayOpening = {replay:open,skip:end,get state(){return state;},get elapsed(){return film.currentTime*1000;},ready:true};
  if (!location.hash && window.top === window.self) open();
})();
