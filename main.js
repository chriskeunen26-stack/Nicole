/* Nicole Care & Beauty — main.js */
'use strict';

// ── Custom cursor ──────────────────────────────────
const cursor   = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;

if (window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });
  const animateCursor = () => {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(animateCursor);
  };
  animateCursor();
}

// ── Navbar scroll ──────────────────────────────────
const navbar = document.getElementById('navbar');
const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 50);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── Mobile hamburger ───────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
const setMenuOverlayElements = (hide) => {
  document.querySelectorAll('iframe, video').forEach(el => {
    el.style.visibility = hide ? 'hidden' : '';
  });
};

hamburger?.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  setMenuOverlayElements(open);
});
navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  document.body.style.overflow = '';
  setMenuOverlayElements(false);
}));

// ── Intersection observer for reveal ──────────────
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const delay = parseFloat(el.dataset.delay || 0);
    setTimeout(() => el.classList.add('visible'), delay);
    revealObs.unobserve(el);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.dataset.delay = (i % 5) * 90;
  revealObs.observe(el);
});

// ── Counter animation ──────────────────────────────
const counters = document.querySelectorAll('.stat-num[data-target]');
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el     = entry.target;
    const target = +el.dataset.target;
    const dur    = 1800;
    const start  = performance.now();
    const tick   = now => {
      const p = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(ease * target);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    };
    requestAnimationFrame(tick);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => counterObs.observe(c));

// ── Hero canvas animatie ──────────────────────────
const canvas = document.getElementById('hero-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, particles, petals;

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };
  window.addEventListener('resize', resize);
  resize();

  // Drijvende lichtbollen
  class Particle {
    constructor() { this.reset(true); }
    reset(initial) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : H + 60;
      this.r  = Math.random() * 120 + 40;
      this.vx = (Math.random() - .5) * .3;
      this.vy = -(Math.random() * .4 + .1);
      this.a  = Math.random() * .12 + .03;
      this.da = (Math.random() - .5) * .001;
      const palette = [
        [196,149,122], [168,120,96], [232,213,204],
        [201,169,110], [138,100,80]
      ];
      this.color = palette[Math.floor(Math.random() * palette.length)];
    }
    update() {
      this.x += this.vx + Math.sin(Date.now() * .0005 + this.y * .01) * .3;
      this.y += this.vy;
      this.a += this.da;
      if (this.a < .02) this.da = Math.abs(this.da);
      if (this.a > .14) this.da = -Math.abs(this.da);
      if (this.y < -this.r * 2) this.reset(false);
    }
    draw() {
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r);
      const [r,g2,b] = this.color;
      g.addColorStop(0, `rgba(${r},${g2},${b},${this.a})`);
      g.addColorStop(1, `rgba(${r},${g2},${b},0)`);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
  }

  // Drijvende bloemblaadjes
  class Petal {
    constructor() { this.reset(true); }
    reset(initial) {
      this.x    = Math.random() * W;
      this.y    = initial ? Math.random() * H : -20;
      this.size = Math.random() * 8 + 4;
      this.rot  = Math.random() * Math.PI * 2;
      this.vx   = (Math.random() - .5) * .8;
      this.vy   = Math.random() * .6 + .2;
      this.vr   = (Math.random() - .5) * .02;
      this.a    = Math.random() * .35 + .1;
      this.sway = Math.random() * 2;
      this.swaySpeed = Math.random() * .02 + .005;
    }
    update() {
      this.sway += this.swaySpeed;
      this.x  += this.vx + Math.sin(this.sway) * .8;
      this.y  += this.vy;
      this.rot += this.vr;
      if (this.y > H + 20) this.reset(false);
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.globalAlpha = this.a;
      ctx.fillStyle = `rgba(232,213,204,1)`;
      // Bloemblaadje vorm
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * .5, this.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  // Beweeglijke lijnen op de achtergrond
  class Wave {
    constructor(i) {
      this.i     = i;
      this.speed = .0003 + i * .0001;
      this.amp   = 60 + i * 30;
      this.y     = H * (.2 + i * .2);
      this.color = `rgba(196,149,122,${.03 + i * .015})`;
    }
    draw(t) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const y = this.y + Math.sin(x * .005 + t * this.speed * 1000 + this.i) * this.amp
                         + Math.sin(x * .009 + t * this.speed * 600) * (this.amp * .4);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  particles = Array.from({length: 14}, () => new Particle());
  petals    = Array.from({length: 22}, () => new Petal());
  const waves = [0,1,2,3].map(i => new Wave(i));

  let t0 = null;
  const animate = (t) => {
    if (!t0) t0 = t;
    const elapsed = t - t0;
    ctx.clearRect(0, 0, W, H);

    // Achtergrond glow sweep
    const sweep = ctx.createLinearGradient(
      Math.sin(elapsed * .0003) * W * .5 + W * .3, 0,
      Math.cos(elapsed * .0002) * W * .4 + W * .6, H
    );
    sweep.addColorStop(0, 'rgba(196,149,122,.04)');
    sweep.addColorStop(.5,'rgba(168,120,96,.06)');
    sweep.addColorStop(1, 'rgba(196,149,122,.02)');
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, W, H);

    waves.forEach(w => w.draw(elapsed));
    particles.forEach(p => { p.update(); p.draw(); });
    petals.forEach(p => { p.update(); p.draw(); });

    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}

// ── Tarief tabs ────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab)?.classList.add('active');
  });
});

// ── Card tilt (subtle 3D on behandeling cards) ────
document.querySelectorAll('.behandeling-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const x  = (e.clientX - r.left) / r.width  - 0.5;
    const y  = (e.clientY - r.top)  / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 4}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
    setTimeout(() => card.style.transition = '', 600);
  });
});

// ── Gift card tilt ────────────────────────────────
const giftCard = document.querySelector('.gift-card');
giftCard?.addEventListener('mousemove', e => {
  const r = giftCard.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width  - 0.5;
  const y = (e.clientY - r.top)  / r.height - 0.5;
  giftCard.style.transform = `perspective(900px) rotateY(${x * 18}deg) rotateX(${-y * 12}deg) translateY(-8px)`;
});
giftCard?.addEventListener('mouseleave', () => {
  giftCard.style.transform = '';
});

// ── Afspraak form ─────────────────────────────────
const form      = document.getElementById('afspraak-form');
const submitBtn = document.getElementById('submit-btn');
const success   = document.getElementById('form-success');

form?.addEventListener('submit', e => {
  e.preventDefault();
  submitBtn.innerHTML = '<span>Bezig…</span>';
  submitBtn.disabled = true;
  submitBtn.style.opacity = '.7';
  setTimeout(() => {
    submitBtn.style.display = 'none';
    success.style.display = 'flex';
    form.reset();
  }, 1400);
});

// ── Smooth active nav highlight ───────────────────
const sections   = document.querySelectorAll('section[id], footer[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
const activeObs  = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach(a => {
      const active = a.getAttribute('href') === '#' + entry.target.id;
      a.style.fontWeight = active ? '500' : '';
    });
  });
}, { threshold: 0.4 });
sections.forEach(s => activeObs.observe(s));

// ── Video afspeelsnelheid ─────────────────────────
const laserVideo = document.querySelector('.laser-video');
if (laserVideo) laserVideo.playbackRate = 0.5;

// ── Min date on date input ────────────────────────
const dateInput = document.getElementById('datum');
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
}
