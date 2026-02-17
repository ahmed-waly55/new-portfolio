/* ============================================================
   Ahmed Waly PORTFOLIO — script.js
   ============================================================ */
'use strict';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ============================================================
   1. NAVBAR — scroll + active link + hamburger
   ============================================================ */
(function initNavbar() {
  const navbar   = $('#navbar');
  const hamburger= $('#hamburger');
  const mobileMenu = $('#mobile-menu');
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  let ticking    = false;

  // Scroll: add .scrolled class
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 30);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Hamburger toggle
  function toggleMenu(open) {
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    toggleMenu(!hamburger.classList.contains('open'));
  });

  // Close mobile menu on link click
  $$('.mob-link').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleMenu(false);
  });

  // Active nav link on scroll
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('active', active);
        });
      }
    });
  }, { threshold: 0.4, rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))}px 0px -30% 0px` });

  sections.forEach(s => sectionObserver.observe(s));
})();

/* ============================================================
   2. SMOOTH SCROLL
   ============================================================ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = $('#navbar').offsetHeight;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - navH,
        behavior: 'smooth'
      });
    });
  });
})();

/* ============================================================
   3. TYPING ANIMATION
   ============================================================ */
(function initTyping() {
  const el = $('#typed-text');
  if (!el) return;

  const words = [
    'Front-End Engineer',
    'Angular Developer',
    'Node.js Developer',
    'MEAN STACK Developer',
    'Problem Solver',
  ];

  let wi = 0, ci = 0, deleting = false, paused = false;
  const PAUSE = 1800, TYPE_SPEED = 85, DEL_SPEED = 45;

  function tick() {
    const word = words[wi];
    if (paused) {
      paused   = false;
      deleting = true;
      setTimeout(tick, DEL_SPEED);
      return;
    }
    if (deleting) {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        wi = (wi + 1) % words.length;
        setTimeout(tick, 350);
        return;
      }
    } else {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) {
        paused = true;
        setTimeout(tick, PAUSE);
        return;
      }
    }
    setTimeout(tick, deleting ? DEL_SPEED : TYPE_SPEED);
  }

  setTimeout(tick, 700);
})();

/* ============================================================
   4. PARTICLE CANVAS — dark navy dots
   ============================================================ */
(function initCanvas() {
  const canvas = $('#bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const PX  = Math.min(window.devicePixelRatio || 1, 2);
  const N   = window.innerWidth < 768 ? 55 : 120;

  let W, H, pts, animId;

  class Point {
    constructor(initial) {
      this.reset(initial);
    }
    reset(initial) {
      this.x  = Math.random() * (W || window.innerWidth);
      this.y  = initial ? Math.random() * (H || window.innerHeight) : (H || window.innerHeight) + 5;
      this.r  = Math.random() * 1.5 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.28;
      this.vy = -(Math.random() * 0.35 + 0.08);
      this.a  = Math.random() * 0.45 + 0.05;
      this.da = (Math.random() - 0.5) * 0.003;
      this.life = initial ? (Math.random() * 200 | 0) : 0;
      this.maxL = (Math.random() * 220 + 160) | 0;
    }
    update() {
      this.x    += this.vx;
      this.y    += this.vy;
      this.a    += this.da;
      this.a     = clamp(this.a, 0.02, 0.55);
      if (++this.life > this.maxL || this.y < -8) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x * PX, this.y * PX, this.r * PX, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139,92,246,${this.a})`;
      ctx.fill();
    }
  }

  function resize() {
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width  = W * PX;
    canvas.height = H * PX;
  }

  function drawLinks() {
    const D = 110;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < D) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x * PX, pts[i].y * PX);
          ctx.lineTo(pts[j].x * PX, pts[j].y * PX);
          ctx.strokeStyle = `rgba(139,92,246,${(1 - d / D) * 0.1})`;
          ctx.lineWidth   = PX * 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function init() {
    resize();
    pts = Array.from({ length: N }, () => new Point(true));
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawLinks();
    pts.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(loop);
  }

  // Only animate when hero is visible
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { if (!animId) loop(); }
      else { cancelAnimationFrame(animId); animId = null; }
    });
  });

  init();
  io.observe(canvas);

  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(init, 200);
  }, { passive: true });
})();

/* ============================================================
   5. REVEAL ON SCROLL (IntersectionObserver)
   ============================================================ */
(function initReveal() {
  // Add .reveal class to key elements
  const targets = [
    '.tl-card', '.exp-card', '.svc-card', '.proj-card',
    '.testi-card', '.skill-bar-item', '.about-img-wrap',
    '.about-content', '.section-head', '.contact-info',
    '.contact-form', '.skills-col', '.about-info-grid',
  ];

  $$(targets.join(',')).forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  $$('.reveal').forEach(el => observer.observe(el));
})();

/* ============================================================
   6. SKILL BARS — animate when visible
   ============================================================ */
(function initSkillBars() {
  const fills = $$('.skill-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.width = el.dataset.w + '%';
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  fills.forEach(f => observer.observe(f));
})();

/* ============================================================
   7. CONTACT FORM — validation
   ============================================================ */
(function initForm() {
  const form    = $('#contact-form');
  const submitBtn = $('#cf-submit');
  const successEl = $('#cf-success');
  if (!form) return;

  const fields = {
    'cf-name':    { min: 2, label: 'Name' },
    'cf-email':   { email: true, label: 'Email' },
    'cf-subject': { min: 3, label: 'Subject' },
    'cf-msg':     { min: 10, label: 'Message' },
  };
  const errIds = {
    'cf-name': 'err-name', 'cf-email': 'err-email',
    'cf-subject': 'err-subject', 'cf-msg': 'err-msg',
  };

  function validateField(id) {
    const input = $(`#${id}`, form);
    const errEl = $(`#${errIds[id]}`);
    const val   = input.value.trim();
    const rule  = fields[id];
    let msg = '';

    if (!val) {
      msg = `${rule.label} is required.`;
    } else if (rule.min && val.length < rule.min) {
      msg = `${rule.label} must be at least ${rule.min} characters.`;
    } else if (rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
      msg = 'Please enter a valid email address.';
    }

    input.classList.toggle('error', !!msg);
    errEl.textContent = msg;
    return !msg;
  }

  Object.keys(fields).forEach(id => {
    const el = $(`#${id}`, form);
    if (!el) return;
    el.addEventListener('blur', () => validateField(id));
    el.addEventListener('input', () => {
      if (el.classList.contains('error')) validateField(id);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const valid = Object.keys(fields).map(id => validateField(id)).every(Boolean);
    if (!valid) return;

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(r => setTimeout(r, 1600));

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
    form.reset();
    successEl.classList.add('show');
    setTimeout(() => successEl.classList.remove('show'), 5000);
  });
})();

/* ============================================================
   8. FOOTER YEAR
   ============================================================ */
(function setYear() {
  const el = $('#yr');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ============================================================
   9. SCROLL PROGRESS BAR
   ============================================================ */
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position:fixed;top:0;left:0;height:2px;width:0%;
    background:linear-gradient(90deg,#3b82f6,#06b6d4);
    z-index:99999;transition:width 0.1s linear;pointer-events:none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = clamp(pct, 0, 100) + '%';
  }, { passive: true });
})();

/* ============================================================
   10. PAGE LOAD INTRO
   ============================================================ */
(function initIntro() {
  const ov = document.createElement('div');
  ov.style.cssText = `
    position:fixed;inset:0;background:#050714;z-index:99998;
    display:flex;align-items:center;justify-content:center;
    font-family:'Poppins',sans-serif;font-size:2.5rem;font-weight:800;
    color:#fff;letter-spacing:0.04em;
    transition:opacity 0.7s cubic-bezier(0.16,1,0.3,1),transform 0.7s cubic-bezier(0.16,1,0.3,1);
  `;
  ov.innerHTML = `<span>Ahmed  WalY</span>`;
  document.body.appendChild(ov);
  document.documentElement.style.overflow = 'hidden';

  window.addEventListener('load', () => {
    setTimeout(() => {
      ov.style.opacity = '0';
      ov.style.transform = 'scale(1.06)';
      document.documentElement.style.overflow = '';
      setTimeout(() => ov.remove(), 700);
    }, 1450);
  });
})();

/* ============================================================
   11. HOME TEXT — stagger in on load
   ============================================================ */
(function initHomeStagger() {
  const items = [
    '.greeting', '.name', '.typing-row',
    '.tagline', '.home-actions', '.social-row'
  ];

  items.forEach((sel, i) => {
    const el = $(sel);
    if (!el) return;
    el.style.opacity  = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.6s cubic-bezier(0.16,1,0.3,1) ${0.15 + i * 0.1}s, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${0.15 + i * 0.1}s`;
  });

  window.addEventListener('load', () => {
    setTimeout(() => {
      items.forEach(sel => {
        const el = $(sel);
        if (!el) return;
        el.style.opacity   = '1';
        el.style.transform = 'none';
      });
    }, 600);
  });

  // Photo side
  const photo = $('.home-photo');
  if (photo) {
    photo.style.opacity  = '0';
    photo.style.transform = 'translateX(40px)';
    photo.style.transition = 'opacity 0.9s cubic-bezier(0.16,1,0.3,1) 0.5s, transform 0.9s cubic-bezier(0.16,1,0.3,1) 0.5s';
    window.addEventListener('load', () => {
      setTimeout(() => {
        photo.style.opacity   = '1';
        photo.style.transform = 'none';
      }, 600);
    });
  }
})();

/* ============================================================
   ABOUT STATS — animated counter
   ============================================================ */
(function initAboutCounters() {
  const nums = document.querySelectorAll('.astat-num[data-count]');
  if (!nums.length) return;

  const lerp = (a, b, t) => a + (b - a) * t;
  let ran = false;

  const observer = new IntersectionObserver((entries) => {
    if (ran) return;
    if (entries.some(e => e.isIntersecting)) {
      ran = true;
      nums.forEach(el => {
        const target = +el.dataset.count;
        const dur    = 1400;
        const start  = performance.now();
        (function step(now) {
          const t = Math.min((now - start) / dur, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(lerp(0, target, ease));
          if (t < 1) requestAnimationFrame(step);
        })(start);
      });
    }
  }, { threshold: 0.5 });

  const row = document.querySelector('.about-stats-row');
  if (row) observer.observe(row);
})();
