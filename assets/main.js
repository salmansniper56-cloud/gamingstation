/* NeonStation – shared interactions */
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];

  // Loader
  addEventListener('load', () => setTimeout(() => $('#loader')?.classList.add('done'), reduce ? 0 : 900));
  setTimeout(() => $('#loader')?.classList.add('done'), 3500); // safety

  // Year
  $$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());

  // Mobile menu
  const burger = $('.burger'), menu = $('.menu');
  burger?.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? '✕' : '☰';
  });

  // Cursor glow
  const glow = $('.cursor-glow');
  if (glow && !reduce) addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; }, {passive:true});

  // Particle starfield
  const c = $('#bg-canvas');
  if (c && !reduce) {
    const ctx = c.getContext('2d'); let w, h, pts;
    const colors = getComputedStyle(document.body).getPropertyValue('--accent').trim() ? ['#ff2bd6','#22e6ff','#ffffff','#8b2bff'] : ['#fff'];
    const gta = document.body.classList.contains('theme-gta5');
    const pal = gta ? ['#2bff88','#ffe14d','#ffffff','#22e6ff'] : colors;
    function size(){ w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio; c.style.width = innerWidth+'px'; c.style.height = innerHeight+'px';
      pts = Array.from({length: Math.min(110, Math.floor(innerWidth/12))}, () => ({x:Math.random()*w, y:Math.random()*h, r:(Math.random()*1.6+.3)*devicePixelRatio, s:Math.random()*.35+.05, c:pal[Math.floor(Math.random()*pal.length)], t:Math.random()*6.28})); }
    size(); addEventListener('resize', size);
    (function draw(){
      ctx.clearRect(0,0,w,h);
      for (const p of pts){ p.y -= p.s*devicePixelRatio; p.t += .03; if (p.y < -5) { p.y = h+5; p.x = Math.random()*w; }
        ctx.globalAlpha = .35 + Math.sin(p.t)*.3; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.28); ctx.fill(); }
      requestAnimationFrame(draw);
    })();
  }

  // Typing effect
  const typed = $('.typed');
  if (typed) {
    const words = JSON.parse(typed.dataset.words || '[]'); let i=0, j=0, del=false;
    if (reduce || !words.length) { if (words[0]) typed.textContent = words[0]; }
    else (function loop(){
      const wd = words[i]; typed.textContent = wd.slice(0, j);
      if (!del && j++ === wd.length) { del = true; return setTimeout(loop, 1400); }
      if (del && j-- === 0) { del = false; i = (i+1) % words.length; }
      setTimeout(loop, del ? 40 : 75);
    })();
  }

  // Count-up stats
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; io.unobserve(el);
    if (el.dataset.count) { const end = +el.dataset.count, suf = el.dataset.suffix || ''; let n = 0; const st = performance.now();
      (function step(t){ n = Math.min(1,(t-st)/1200); el.textContent = Math.round(end*(1-Math.pow(1-n,3))) + suf; if(n<1) requestAnimationFrame(step); })(st);
    } else el.classList.add('in');
  }), {threshold:.15});
  $$('.reveal,[data-count]').forEach(el => io.observe(el));

  // 3D tilt cards
  if (!reduce && matchMedia('(hover:hover)').matches) $$('.gcard').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
      card.style.transform = `perspective(900px) rotateY(${(x-.5)*14}deg) rotateX(${(.5-y)*12}deg) scale(1.02)`;
      card.style.setProperty('--mx', x*100+'%'); card.style.setProperty('--my', y*100+'%');
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });

  // TOC active state
  const tocLinks = $$('.toc a');
  if (tocLinks.length) {
    const map = new Map(tocLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { tocLinks.forEach(a => a.classList.remove('active')); map.get(e.target.id)?.classList.add('active'); } }), {rootMargin:'-40% 0px -55% 0px'});
    map.forEach((_, id) => { const s = document.getElementById(id); s && tio.observe(s); });
  }

  // Back to top
  const top = $('#toTop');
  addEventListener('scroll', () => top?.classList.toggle('show', scrollY > 700), {passive:true});
  top?.addEventListener('click', () => scrollTo({top:0, behavior:'smooth'}));

  // ===== Game player =====
  const frame = $('#gameFrame');
  if (frame) {
    const GAME_URL = frame.dataset.src;
    const overlay = $('#overlay'), fallback = $('#fallback'), screen = $('#screen');
    let loaded = false, timer;
    function loadGame(){
      loaded = false; fallback.classList.add('hidden'); overlay.classList.add('hidden');
      frame.src = GAME_URL;
      clearTimeout(timer); timer = setTimeout(() => { if (!loaded) fallback.classList.remove('hidden'); }, 25000);
    }
    frame.addEventListener('load', () => { if (frame.getAttribute('src')) { loaded = true; fallback.classList.add('hidden'); } });
    $('#btnPlay')?.addEventListener('click', loadGame);
    $('#btnRetry')?.addEventListener('click', loadGame);
    $('#btnReload')?.addEventListener('click', () => frame.getAttribute('src') ? loadGame() : null);
    $('#btnTheatre')?.addEventListener('click', () => document.body.classList.toggle('theatre'));
    $('#btnFull')?.addEventListener('click', () => { if (!frame.getAttribute('src')) loadGame(); (screen.requestFullscreen || screen.webkitRequestFullscreen)?.call(screen); });
    $$('[data-play]').forEach(b => b.addEventListener('click', () => { if (!frame.getAttribute('src')) setTimeout(loadGame, 450); }));
  }
})();
