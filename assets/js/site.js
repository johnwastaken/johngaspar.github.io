/* ==========================================================================
   John Gaspar — Interactive Portfolio & Hardware Visualization Script
   Zero external dependencies (pure modern vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. Theme Toggle (Dark default / Light optional) ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('jg-theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  } else if (!root.getAttribute('data-theme')) {
    root.setAttribute('data-theme', 'dark');
  }

  function updateThemeButton() {
    if (!themeBtn) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.innerHTML = isDark
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }

  updateThemeButton();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('jg-theme', next);
      updateThemeButton();
    });
  }

  /* ---------- 2. Mobile Navigation Drawer & Scroll-Spy ---------- */
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const navLinksList = document.getElementById('nav-links');

  if (mobileToggle && navLinksList) {
    mobileToggle.addEventListener('click', () => {
      const open = navLinksList.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });

    navLinksList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinksList.classList.remove('is-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const observedSections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );
    observedSections.forEach((sec) => spy.observe(sec));
  }

  /* ---------- 3. Dynamic Neural Signal & Attention Field Canvas ---------- */
  const canvas = document.getElementById('header-canvas');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let heroVisible = true;
    let rafId = null;

    const pointer = { x: -9999, y: -9999, active: false };
    const pulses = [];
    const ripples = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const heroEl = canvas.parentElement;
    if (heroEl && !prefersReducedMotion) {
      heroEl.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      });
      heroEl.addEventListener('mouseleave', () => {
        pointer.active = false;
        pointer.x = -9999;
        pointer.y = -9999;
      });
      heroEl.addEventListener('click', (e) => {
        // Trigger subtle attentional wave ripple on banner clicks (excluding links/buttons)
        if (e.target.closest('a, button')) return;
        const rect = canvas.getBoundingClientRect();
        const rx = e.clientX - rect.left;
        const ry = e.clientY - rect.top;
        ripples.push({ x: rx, y: ry, radius: 6, maxRadius: Math.max(width, height) * 0.42, alpha: 0.55 });
      });

      if ('IntersectionObserver' in window) {
        const visObs = new IntersectionObserver(
          (entries) => {
            heroVisible = entries[0]?.isIntersecting ?? true;
            if (heroVisible && !rafId) {
              rafId = requestAnimationFrame(renderFrame);
            }
          },
          { threshold: 0.01 }
        );
        visObs.observe(heroEl);
      }
    }

    const nodeCount = window.innerWidth < 768 ? 34 : 68;
    const nodes = Array.from({ length: nodeCount }, (_, i) => {
      const depth = 0.45 + Math.random() * 0.55;
      return {
        x: Math.random() * (width || 1200),
        y: Math.random() * (height || 460),
        vx: (Math.random() - 0.5) * 0.55 * depth + 0.12 * depth,
        vy: (Math.random() - 0.5) * 0.48 * depth,
        r: (1.2 + Math.random() * 1.9) * depth,
        depth,
        kind: i % 6 === 0 ? 'gold' : i % 4 === 0 ? 'blue' : 'neutral',
        energy: 0,
        phase: Math.random() * Math.PI * 2
      };
    });

    const waveSpecs = [
      { yRatio: 0.28, amp: 14, freq: 0.0085, speed: 0.00085, phase: 0.2, color: 'blue', width: 1.25 },
      { yRatio: 0.52, amp: 19, freq: 0.0065, speed: 0.00062, phase: 1.9, color: 'gold', width: 1.45 },
      { yRatio: 0.72, amp: 13, freq: 0.0105, speed: -0.00072, phase: 3.4, color: 'cyan', width: 1.15 },
      { yRatio: 0.86, amp: 10, freq: 0.0075, speed: 0.0005, phase: 5.1, color: 'blue', width: 1.0 }
    ];

    let lastPulseSpawn = 0;

    function spawnPulse(fromIdx, toIdx, colorKind) {
      if (pulses.length > 22) return;
      pulses.push({
        from: fromIdx,
        to: toIdx,
        t: 0,
        speed: 0.018 + Math.random() * 0.016,
        color: colorKind
      });
    }

    function drawAmbientOrbs(now, isDark) {
      const t = now * 0.00028;
      const orbs = [
        {
          x: width * (0.24 + 0.14 * Math.sin(t * 1.1)),
          y: height * (0.34 + 0.18 * Math.cos(t * 0.85)),
          r: Math.max(width, height) * 0.36,
          rgba: isDark ? 'rgba(0, 100, 224, 0.17)' : 'rgba(26, 115, 232, 0.08)'
        },
        {
          x: width * (0.76 + 0.12 * Math.cos(t * 0.9)),
          y: height * (0.42 + 0.18 * Math.sin(t * 1.15)),
          r: Math.max(width, height) * 0.34,
          rgba: isDark ? 'rgba(248, 187, 16, 0.13)' : 'rgba(248, 187, 16, 0.11)'
        },
        {
          x: width * (0.52 + 0.16 * Math.sin(t * 0.7 + 2.1)),
          y: height * (0.78 + 0.12 * Math.cos(t * 1.05)),
          r: Math.max(width, height) * 0.3,
          rgba: isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(56, 189, 248, 0.07)'
        }
      ];

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, o.rgba);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
    }

    function drawNeuralWaves(now, isDark) {
      const step = width < 640 ? 14 : 10;
      for (let wIdx = 0; wIdx < waveSpecs.length; wIdx++) {
        const w = waveSpecs[wIdx];
        const baseY = height * w.yRatio;
        ctx.beginPath();

        for (let x = 0; x <= width + step; x += step) {
          // Layered harmonic ERP-style envelope
          const env = 0.62 + 0.38 * Math.sin(x * 0.0032 - now * 0.0005 + w.phase);
          let y =
            baseY +
            Math.sin(x * w.freq + now * w.speed + w.phase) * w.amp * env +
            Math.cos(x * w.freq * 2.1 - now * w.speed * 1.4) * (w.amp * 0.28);

          // Subtle cursor resonance ripple
          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = baseY - pointer.y;
            const d = Math.hypot(dx, dy);
            if (d < 170) {
              const boost = (1 - d / 170);
              y += Math.sin(d * 0.06 - now * 0.006) * 14 * boost * boost;
            }
          }

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const grad = ctx.createLinearGradient(0, 0, width, 0);
        const alpha = isDark ? 0.24 : 0.16;
        const colorMid =
          w.color === 'gold'
            ? `rgba(248, 187, 16, ${alpha})`
            : w.color === 'cyan'
              ? `rgba(56, 189, 248, ${alpha * 0.85})`
              : `rgba(96, 165, 250, ${alpha * 0.9})`;

        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.18, colorMid);
        grad.addColorStop(0.82, colorMid);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = w.width;
        ctx.stroke();
      }
    }

    function renderFrame(now) {
      rafId = null;
      ctx.clearRect(0, 0, width, height);
      const isDark = root.getAttribute('data-theme') === 'dark';
      const linkDist = width < 768 ? 115 : 155;

      // 1. Ambient moving light fields
      drawAmbientOrbs(now, isDark);

      // 2. Live EEG / ERP harmonic waveforms
      drawNeuralWaves(now, isDark);

      // 3. Expanding click ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.radius += 5.2;
        rp.alpha *= 0.965;
        if (rp.alpha < 0.015 || rp.radius > rp.maxRadius) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(248, 187, 16, ${rp.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 4. Update & connect synaptic nodes
      const activePairs = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;

          // Gentle wrap-around horizontally & soft bounce vertically
          if (n.x > width + 24) n.x = -24;
          if (n.x < -24) n.x = width + 24;
          if (n.y < 8 || n.y > height - 8) n.vy *= -1;
          n.y = Math.max(4, Math.min(height - 4, n.y));

          // Cursor subtle magnetic pull
          if (pointer.active) {
            const pdx = pointer.x - n.x;
            const pdy = pointer.y - n.y;
            const pd = Math.hypot(pdx, pdy);
            if (pd > 24 && pd < 190) {
              n.x += (pdx / pd) * 0.28 * n.depth;
              n.y += (pdy / pd) * 0.28 * n.depth;
              n.energy = Math.min(1, n.energy + 0.035);
            }
          }

          // Energize nodes touched by click ripples
          for (let r = 0; r < ripples.length; r++) {
            const rp = ripples[r];
            const rd = Math.hypot(n.x - rp.x, n.y - rp.y);
            if (Math.abs(rd - rp.radius) < 16) {
              n.energy = 1;
            }
          }

          n.energy *= 0.955;
        }

        // Pairwise edges
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dx = n.x - n2.x;
          const dy = n.y - n2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const strength = 1 - dist / linkDist;
            const energyBoost = Math.max(n.energy, n2.energy);
            const baseA = isDark ? 0.22 : 0.16;
            ctx.strokeStyle =
              energyBoost > 0.22
                ? `rgba(248, 187, 16, ${strength * (baseA + energyBoost * 0.42)})`
                : isDark
                  ? `rgba(148, 179, 224, ${strength * baseA})`
                  : `rgba(71, 85, 105, ${strength * baseA})`;
            ctx.lineWidth = 0.65 + strength * 0.95 + energyBoost * 0.6;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.stroke();

            if (dist > 45 && dist < linkDist * 0.9) {
              activePairs.push([i, j]);
            }
          }
        }

        // Cursor constellation lines
        if (pointer.active) {
          const cd = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (cd < 175) {
            const s = 1 - cd / 175;
            ctx.strokeStyle = `rgba(248, 187, 16, ${s * (isDark ? 0.48 : 0.38)})`;
            ctx.lineWidth = s * 1.45;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // 5. Spawn & animate travelling synaptic signal pulses along edges
      if (!prefersReducedMotion && activePairs.length && now - lastPulseSpawn > 165) {
        lastPulseSpawn = now;
        const pair = activePairs[Math.floor(Math.random() * activePairs.length)];
        const flip = Math.random() > 0.5;
        const fromIdx = flip ? pair[0] : pair[1];
        const toIdx = flip ? pair[1] : pair[0];
        const colorKind = Math.random() > 0.42 ? 'gold' : 'blue';
        spawnPulse(fromIdx, toIdx, colorKind);
      }

      for (let p = pulses.length - 1; p >= 0; p--) {
        const sig = pulses[p];
        sig.t += sig.speed;
        const a = nodes[sig.from];
        const b = nodes[sig.to];
        if (!a || !b || sig.t >= 1) {
          if (b) b.energy = 1;
          pulses.splice(p, 1);
          continue;
        }
        const px = a.x + (b.x - a.x) * sig.t;
        const py = a.y + (b.y - a.y) * sig.t;
        const tailT = Math.max(0, sig.t - 0.18);
        const tx = a.x + (b.x - a.x) * tailT;
        const ty = a.y + (b.y - a.y) * tailT;

        const isGold = sig.color === 'gold';
        const tailGrad = ctx.createLinearGradient(tx, ty, px, py);
        tailGrad.addColorStop(0, isGold ? 'rgba(248, 187, 16, 0)' : 'rgba(96, 165, 250, 0)');
        tailGrad.addColorStop(1, isGold ? 'rgba(252, 211, 77, 0.95)' : 'rgba(147, 197, 253, 0.95)');

        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Glowing pulse head
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 7.5);
        glow.addColorStop(0, isGold ? 'rgba(255, 241, 184, 1)' : 'rgba(219, 234, 254, 1)');
        glow.addColorStop(0.45, isGold ? 'rgba(248, 187, 16, 0.65)' : 'rgba(96, 165, 250, 0.65)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Draw nodes & energy bloom halos
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const breathe = 0.85 + 0.15 * Math.sin(now * 0.0022 + n.phase);
        const r = n.r * breathe + n.energy * 1.4;

        if (n.energy > 0.08 || n.kind === 'gold') {
          const haloR = r * (3.2 + n.energy * 3.4);
          const haloA = n.energy > 0.08 ? 0.34 * n.energy : isDark ? 0.14 : 0.1;
          const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloR);
          halo.addColorStop(0, `rgba(248, 187, 16, ${haloA})`);
          halo.addColorStop(1, 'rgba(248, 187, 16, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        if (n.kind === 'gold' || n.energy > 0.35) {
          ctx.fillStyle = isDark ? 'rgba(248, 187, 16, 0.92)' : 'rgba(217, 151, 0, 0.85)';
        } else if (n.kind === 'blue') {
          ctx.fillStyle = isDark ? 'rgba(96, 165, 250, 0.78)' : 'rgba(26, 115, 232, 0.55)';
        } else {
          ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.55)' : 'rgba(100, 116, 139, 0.45)';
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion && heroVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    if (prefersReducedMotion) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  /* ---------- 4. Shipped Hardware Showcase Controls ---------- */
  const orgFilterBtns = Array.from(document.querySelectorAll('[data-org-filter]'));
  const viewSwitchBtns = Array.from(document.querySelectorAll('[data-hw-view]'));
  const hwGroups = Array.from(document.querySelectorAll('.hw-group[data-org]'));
  const hwGallery = document.getElementById('hw-gallery');
  const hwTimeline = document.getElementById('hw-timeline');

  orgFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-org-filter');
      orgFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      hwGroups.forEach((group) => {
        const org = group.getAttribute('data-org');
        group.classList.toggle('is-hidden', target !== 'all' && org !== target);
      });
    });
  });

  viewSwitchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-hw-view');
      viewSwitchBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (hwGallery && hwTimeline) {
        hwGallery.classList.toggle('is-hidden', view !== 'gallery');
        hwTimeline.classList.toggle('is-hidden', view !== 'timeline');
      }
      // Show company filter only in gallery view (timeline shows all orgs in parallel tracks)
      const orgFilterWrap = document.getElementById('hw-org-filter-wrap');
      if (orgFilterWrap) {
        orgFilterWrap.style.opacity = view === 'timeline' ? '0.45' : '1';
        orgFilterWrap.style.pointerEvents = view === 'timeline' ? 'none' : 'auto';
      }
    });
  });

  /* ---------- 5. Interactive Google Pixel 7 -> 10 Series Explorer ---------- */
  const PIXEL_GENERATIONS = {
    all: {
      title: 'Pixel 7 → 10 Portfolio (4 Generations)',
      years: '2022 – 2026 Launches',
      summary:
        'Four generations of Pixel hardware spanning flagship, compact, Pro XL, a-series, and foldable phones — from the anodized aluminum camera visor (7–8) to the sculpted floating pill bar (9–10).',
      caption: 'Pixel 7 Pro · Pixel 8 Pro · Pixel 9 Pro · Pixel 10 Pro / Pro XL',
      img: 'assets/images/products/pixel-all.gif',
      alt: 'Animated transparent showcase of Pixel 7, 8, 9, and 10 series smartphones',
      devices: [
        { name: 'Pixel 7 / 7 Pro / 7a', type: 'phone' },
        { name: 'Pixel Fold', type: 'fold' },
        { name: 'Pixel 8 / 8 Pro / 8a', type: 'phone' },
        { name: 'Pixel 9 / 9 Pro / 9 Pro XL / 9a', type: 'phone' },
        { name: 'Pixel 9 Pro Fold', type: 'fold' },
        { name: 'Pixel 10 / 10 Pro / 10 Pro XL / 10a', type: 'phone' }
      ]
    },
    '7': {
      title: 'Pixel 7 Series',
      years: '2022 – 2023',
      summary:
        'Tensor G2 generation introducing the refined anodized aluminum camera visor alongside Google’s first foldable smartphone, the Pixel Fold.',
      caption: 'Pixel 7 · Pixel 7 Pro · Pixel 7a · Pixel Fold',
      img: 'assets/images/products/pixel-7.gif',
      alt: 'Google Pixel 7 Pro animated transparent render',
      devices: [
        { name: 'Pixel 7', type: 'phone' },
        { name: 'Pixel 7 Pro', type: 'phone' },
        { name: 'Pixel 7a', type: 'phone' },
        { name: 'Pixel Fold', type: 'fold' }
      ]
    },
    '8': {
      title: 'Pixel 8 Series',
      years: '2023 – 2024',
      summary:
        'Tensor G3 lineup featuring softer ergonomic corner radii, Actua displays, temperature sensor on Pro, and a unified pill cutout across the signature camera visor.',
      caption: 'Pixel 8 · Pixel 8 Pro · Pixel 8a',
      img: 'assets/images/products/pixel-8.gif',
      alt: 'Google Pixel 8 Pro animated transparent render',
      devices: [
        { name: 'Pixel 8', type: 'phone' },
        { name: 'Pixel 8 Pro', type: 'phone' },
        { name: 'Pixel 8a', type: 'phone' }
      ]
    },
    '9': {
      title: 'Pixel 9 Series',
      years: '2024 – 2025',
      summary:
        'Major industrial redesign introducing flat satin rails, the iconic floating pill camera bar, dual Pro sizes (Pro & Pro XL), and the ultra-thin Pixel 9 Pro Fold.',
      caption: 'Pixel 9 · 9 Pro · 9 Pro XL · 9 Pro Fold · 9a',
      img: 'assets/images/products/pixel-9.gif',
      alt: 'Google Pixel 9 Pro animated transparent render',
      devices: [
        { name: 'Pixel 9', type: 'phone' },
        { name: 'Pixel 9 Pro', type: 'phone' },
        { name: 'Pixel 9 Pro XL', type: 'phone' },
        { name: 'Pixel 9 Pro Fold', type: 'fold' },
        { name: 'Pixel 9a', type: 'phone' }
      ]
    },
    '10': {
      title: 'Pixel 10 Series',
      years: '2025 – 2026',
      summary:
        'Tensor G5 & Gemini-native hardware generation bringing Qi2 magnetic Pixelsnap accessory support and refined triple-camera architectures across Pixel 10, 10 Pro, 10 Pro XL, and 10a.',
      caption: 'Pixel 10 · 10 Pro · 10 Pro XL · 10a',
      img: 'assets/images/products/pixel-10.gif',
      alt: 'Google Pixel 10 Pro animated transparent render',
      devices: [
        { name: 'Pixel 10', type: 'phone' },
        { name: 'Pixel 10 Pro', type: 'phone' },
        { name: 'Pixel 10 Pro XL', type: 'phone' },
        { name: 'Pixel 10a', type: 'phone' }
      ]
    }
  };

  const pixelBlueprintEl = document.getElementById('pixel-blueprint');
  const pixelCaptionEl = document.getElementById('pixel-caption');
  const pixelGenTitleEl = document.getElementById('pixel-gen-title');
  const pixelGenYearsEl = document.getElementById('pixel-gen-years');
  const pixelGenSummaryEl = document.getElementById('pixel-gen-summary');
  const pixelDeviceChipsEl = document.getElementById('pixel-device-chips');
  const pixelTriggers = Array.from(document.querySelectorAll('[data-pixel-gen]'));

  function renderPixelGen(key) {
    const data = PIXEL_GENERATIONS[key] || PIXEL_GENERATIONS.all;
    if (pixelBlueprintEl) {
      pixelBlueprintEl.innerHTML = `<img class="pixel-gif" src="${data.img}" alt="${data.alt}" />`;
    }
    if (pixelCaptionEl) pixelCaptionEl.textContent = data.caption;
    if (pixelGenTitleEl) pixelGenTitleEl.textContent = data.title;
    if (pixelGenYearsEl) pixelGenYearsEl.textContent = data.years;
    if (pixelGenSummaryEl) pixelGenSummaryEl.textContent = data.summary;
    if (pixelDeviceChipsEl) {
      pixelDeviceChipsEl.innerHTML = data.devices
        .map(
          (d) =>
            `<span class="device-chip device-chip--${d.type}"><span class="device-chip__dot"></span>${d.name}</span>`
        )
        .join('');
    }
    pixelTriggers.forEach((btn) => {
      const isMatch = btn.getAttribute('data-pixel-gen') === key;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  }

  pixelTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      renderPixelGen(btn.getAttribute('data-pixel-gen'));
    });
  });

  renderPixelGen('all');

  /* ---------- 6. Publications Filter, Sort, Live Citations & Preview Modal ---------- */
  const pubGrid = document.getElementById('pub-grid');
  const pubFilterBtns = Array.from(document.querySelectorAll('[data-pub-filter]'));
  const pubSortBtns = Array.from(document.querySelectorAll('[data-pub-sort]'));
  const pubCards = Array.from(document.querySelectorAll('.pub-card[data-topic]'));
  const pubCountEl = document.getElementById('pub-count');
  const pubTotalEl = document.getElementById('pub-total-citations');
  const pubHIndexEl = document.getElementById('pub-h-index');
  const pubPapersEl = document.getElementById('pub-total-papers');
  const pubStatusEl = document.getElementById('pub-citation-status');
  const heroCitationsEl = document.getElementById('hero-citations-total');
  const pubChartBarsEl = document.getElementById('pub-chart-bars');
  const pubChartAxisEl = document.getElementById('pub-chart-axis');
  const pubChartReadoutEl = document.getElementById('pub-chart-readout');
  const pubChartPeakEl = document.getElementById('pub-chart-peak');

  const BASELINE_BY_YEAR = {
    2012: 6, 2013: 13, 2014: 22, 2015: 20, 2016: 38,
    2017: 53, 2018: 71, 2019: 94, 2020: 79, 2021: 120,
    2022: 117, 2023: 90, 2024: 111, 2025: 109, 2026: 79
  };

  function renderCitationChart(byYearObj) {
    if (!pubChartBarsEl || !byYearObj) return;
    const years = Object.keys(byYearObj)
      .map(Number)
      .filter((y) => !Number.isNaN(y) && byYearObj[y] >= 0)
      .sort((a, b) => a - b);
    if (!years.length) return;

    const minY = years[0];
    const maxY = years[years.length - 1];
    const series = [];
    let peakCount = 0;
    let peakYear = maxY;

    for (let y = minY; y <= maxY; y++) {
      const c = Number(byYearObj[y] || 0);
      series.push({ year: y, count: c });
      if (c >= peakCount) {
        peakCount = c;
        peakYear = y;
      }
    }

    const maxVal = Math.max(peakCount, 1);
    pubChartBarsEl.innerHTML = series
      .map((pt) => {
        const pct = Math.max(6, Math.round((pt.count / maxVal) * 100));
        const isPeak = pt.year === peakYear ? ' is-peak' : '';
        const label = `${pt.year}: ${pt.count.toLocaleString()} ${pt.count === 1 ? 'citation' : 'citations'}`;
        return `<button class="pub-bar-col${isPeak}" type="button" data-year="${pt.year}" data-count="${pt.count}" aria-label="${label}" title="${label}"><span class="pub-bar-fill" style="height:${pct}%"></span></button>`;
      })
      .join('');

    if (pubChartPeakEl) {
      pubChartPeakEl.textContent = `Peak: ${peakCount.toLocaleString()} (${peakYear})`;
    }
    if (pubChartAxisEl) {
      const midY = Math.round((minY + maxY) / 2);
      pubChartAxisEl.innerHTML = `<span>${minY}</span><span>${midY}</span><span>${maxY}</span>`;
    }

    const resetReadout = () => {
      if (pubChartReadoutEl) {
        pubChartReadoutEl.textContent = 'Citations / year';
        pubChartReadoutEl.classList.remove('is-active');
      }
    };

    pubChartBarsEl.querySelectorAll('.pub-bar-col').forEach((col) => {
      const show = () => {
        if (!pubChartReadoutEl) return;
        const y = col.getAttribute('data-year');
        const c = parseInt(col.getAttribute('data-count') || '0', 10);
        pubChartReadoutEl.textContent = `${y} · ${c.toLocaleString()} ${c === 1 ? 'citation' : 'citations'}`;
        pubChartReadoutEl.classList.add('is-active');
      };
      col.addEventListener('mouseenter', show);
      col.addEventListener('focus', show);
      col.addEventListener('mouseleave', resetReadout);
      col.addEventListener('blur', resetReadout);
    });
  }

  let activePubFilter = 'all';
  let activePubSort = 'year';

  function formatCiteBadge(badge, count) {
    const numEl = badge.querySelector('.js-cite-count');
    if (numEl) {
      numEl.textContent = count.toLocaleString();
    }
    const label = count === 1 ? 'citation' : 'citations';
    badge.innerHTML = `<span class="js-cite-count">${count.toLocaleString()}</span> ${label}`;
  }

  function updateCitationStats() {
    const counts = pubCards
      .map((card) => parseInt(card.getAttribute('data-citations') || '0', 10) || 0)
      .sort((a, b) => b - a);
    const total = counts.reduce((sum, c) => sum + c, 0);
    const top = counts[0] || 0;
    let h = 0;
    for (let i = 0; i < counts.length; i++) {
      if (counts[i] >= i + 1) h = i + 1;
    }

    if (pubTotalEl) pubTotalEl.textContent = total.toLocaleString();
    if (pubHIndexEl) pubHIndexEl.textContent = String(h);
    if (pubPapersEl) pubPapersEl.textContent = String(pubCards.length);
    if (heroCitationsEl) heroCitationsEl.textContent = total.toLocaleString();
  }

  function applyPubFilterAndSort() {
    let visible = 0;
    const sorted = [...pubCards].sort((a, b) => {
      if (activePubSort === 'citations') {
        const ca = parseInt(a.getAttribute('data-citations') || '0', 10) || 0;
        const cb = parseInt(b.getAttribute('data-citations') || '0', 10) || 0;
        if (cb !== ca) return cb - ca;
      }
      const oa = parseInt(a.getAttribute('data-order') || '0', 10) || 0;
      const ob = parseInt(b.getAttribute('data-order') || '0', 10) || 0;
      return oa - ob;
    });

    sorted.forEach((card) => {
      const topics = (card.getAttribute('data-topic') || '').split(' ');
      const match = activePubFilter === 'all' || topics.includes(activePubFilter);
      card.classList.toggle('is-hidden', !match);
      if (match) visible++;
      if (pubGrid) pubGrid.appendChild(card);
    });

    if (pubCountEl) {
      pubCountEl.textContent = `${visible} / ${pubCards.length}`;
    }
  }

  pubFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePubFilter = btn.getAttribute('data-pub-filter') || 'all';
      pubFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyPubFilterAndSort();
    });
  });

  pubSortBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePubSort = btn.getAttribute('data-pub-sort') || 'year';
      pubSortBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyPubFilterAndSort();
    });
  });

  function applyCitationMap(map, sourceLabel, isLive) {
    let updatedAny = false;
    pubCards.forEach((card) => {
      const doi = (card.getAttribute('data-doi') || '').toLowerCase();
      const entry = map[doi];
      if (!entry || typeof entry.count !== 'number') return;
      const current = parseInt(card.getAttribute('data-citations') || '0', 10) || 0;
      // Preserve higher OpenAlex baseline if Crossref fallback returns a smaller subset
      const finalCount = sourceLabel === 'Crossref' ? Math.max(current, entry.count) : entry.count;
      card.setAttribute('data-citations', String(finalCount));
      const badge = card.querySelector('.pub-cite-badge');
      if (badge) {
        formatCiteBadge(badge, finalCount);
        if (entry.url) badge.href = entry.url;
      }
      updatedAny = true;
    });

    if (updatedAny) {
      updateCitationStats();
      if (activePubSort === 'citations') applyPubFilterAndSort();
    }

    if (pubStatusEl) {
      pubStatusEl.classList.toggle('is-live', Boolean(isLive));
      const txt = pubStatusEl.querySelector('.pub-live-text');
      if (txt) txt.textContent = isLive ? `Live via ${sourceLabel}` : `Synced via ${sourceLabel}`;
    }
  }

  async function hydrateLiveCitations() {
    const dois = pubCards
      .map((c) => (c.getAttribute('data-doi') || '').trim().toLowerCase())
      .filter(Boolean);
    if (!dois.length) return;

    const CACHE_KEY = 'jg-citations-openalex-v2';
    const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && cached.ts && Date.now() - cached.ts < CACHE_TTL_MS && cached.map) {
        applyCitationMap(cached.map, cached.source || 'OpenAlex', true);
        if (cached.byYear) renderCitationChart(cached.byYear);
        return;
      }
    } catch (_) {
      // Ignore storage errors in private browsing
    }

    // Primary: OpenAlex single-request batch API (CORS-enabled, no key required)
    try {
      const filter = 'doi:' + dois.map((d) => `https://doi.org/${d}`).join('|');
      const oaUrl = `https://api.openalex.org/works?filter=${encodeURIComponent(filter)}&per-page=25&select=doi,cited_by_count,id,counts_by_year`;
      const res = await fetch(oaUrl, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`OpenAlex ${res.status}`);
      const json = await res.json();
      const map = {};
      const byYear = {};
      (json.results || []).forEach((w) => {
        const d = (w.doi || '').replace(/^https?:\/\/doi\.org\//i, '').toLowerCase();
        if (d && typeof w.cited_by_count === 'number') {
          map[d] = {
            count: w.cited_by_count,
            url: w.id ? w.id.replace('https://openalex.org/', 'https://openalex.org/works/') : `https://openalex.org/works/https://doi.org/${d}`
          };
        }
        (w.counts_by_year || []).forEach((row) => {
          if (row && typeof row.year === 'number' && typeof row.cited_by_count === 'number') {
            byYear[row.year] = (byYear[row.year] || 0) + row.cited_by_count;
          }
        });
      });
      if (Object.keys(map).length > 0) {
        applyCitationMap(map, 'OpenAlex', true);
        if (Object.keys(byYear).length > 0) renderCitationChart(byYear);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), source: 'OpenAlex', map, byYear }));
        } catch (_) {}
        return;
      }
    } catch (_) {
      // Fall through to Crossref batch fallback
    }

    // Fallback: Crossref single-request batch API
    try {
      const crFilter = dois.map((d) => `doi:${d}`).join(',');
      const crUrl = `https://api.crossref.org/works?filter=${encodeURIComponent(crFilter)}&rows=25&select=DOI,is-referenced-by-count&mailto=john.m.gaspar@gmail.com`;
      const res = await fetch(crUrl, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Crossref ${res.status}`);
      const json = await res.json();
      const map = {};
      ((json.message && json.message.items) || []).forEach((it) => {
        const d = (it.DOI || '').toLowerCase();
        if (d && typeof it['is-referenced-by-count'] === 'number') {
          map[d] = { count: it['is-referenced-by-count'] };
        }
      });
      if (Object.keys(map).length > 0) {
        applyCitationMap(map, 'Crossref', true);
      }
    } catch (_) {
      // Silently keep verified static baseline baked into HTML
    }
  }

  updateCitationStats();
  renderCitationChart(BASELINE_BY_YEAR);
  hydrateLiveCitations();

  // Clean Lightbox Modal for Manuscript Preview Images
  const modal = document.getElementById('pub-modal');
  const modalImg = document.getElementById('pub-modal-img');
  const modalTitle = document.getElementById('pub-modal-title');
  const modalMeta = document.getElementById('pub-modal-meta');
  const modalLink = document.getElementById('pub-modal-link');
  const modalClose = document.getElementById('pub-modal-close');

  function openModal(trigger) {
    if (!modal || !modalImg) return;
    modalImg.src = trigger.getAttribute('data-img') || '';
    modalImg.alt = trigger.getAttribute('data-title') || 'Publication abstract preview';
    if (modalTitle) modalTitle.textContent = trigger.getAttribute('data-title') || '';
    const parentCard = trigger.closest('.pub-card');
    const citeNum = parentCard ? parseInt(parentCard.getAttribute('data-citations') || '0', 10) : 0;
    const baseMeta = trigger.getAttribute('data-meta') || '';
    if (modalMeta) {
      modalMeta.textContent = citeNum > 0
        ? `${baseMeta} · ${citeNum.toLocaleString()} ${citeNum === 1 ? 'citation' : 'citations'}`
        : baseMeta;
    }
    if (modalLink) modalLink.href = trigger.getAttribute('data-href') || '#';
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.js-pub-preview').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  /* ---------- 7. Subtle Scroll Reveal ---------- */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => revObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
