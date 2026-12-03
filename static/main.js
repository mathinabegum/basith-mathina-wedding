/* ═══════════════════════════════════════════════════════════
   Basith & Mathina Wedding E-Invite — main.js
═══════════════════════════════════════════════════════════ */

'use strict';

/* ─── Opening Cover & Background Music ──────────────────── */
(function initLoader() {
  function openInvitation() {
    const loader = document.getElementById('loader');
    const audio  = document.getElementById('bg-audio');

    if (audio) {
      audio.volume = 0.6;
      audio.play().catch((err) => console.warn('Audio play blocked:', err));
    }

    if (loader) {
      loader.classList.add('hidden');
      loader.addEventListener('transitionend', () => {
        loader.remove();
        if (window.AOS) AOS.refresh();
      }, { once: true });
    }

    showMusicToggle(audio);
  }

  function showMusicToggle(audio) {
    if (!audio || document.getElementById('music-toggle')) return;

    const btn = document.createElement('button');
    btn.id = 'music-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Toggle background music');
    btn.title = 'Mute / Unmute Music';
    btn.innerHTML = '<i class="fas fa-volume-up"></i>';

    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '24px',
      left: '20px',
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #8b6914, #c9a84c)',
      color: '#ffffff',
      border: '1.5px solid rgba(255,255,255,0.25)',
      boxShadow: '0 4px 16px rgba(201,168,76,0.35)',
      cursor: 'pointer',
      zIndex: '10000',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
      touchAction: 'manipulation',
      webkitTapHighlightColor: 'transparent',
      transition: 'transform 0.2s ease, opacity 0.2s ease',
    });

    function toggleAudio(e) {
      e.preventDefault();
      e.stopPropagation();

      if (audio.paused || audio.muted) {
        audio.muted = false;
        audio.play().catch(() => {});
        btn.innerHTML = '<i class="fas fa-volume-up"></i>';
        btn.style.opacity = '1';
      } else {
        audio.pause();
        btn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        btn.style.opacity = '0.7';
      }
    }

    btn.addEventListener('click', toggleAudio);
    document.body.appendChild(btn);
  }

  function bindCoverButton() {
    const openBtn = document.getElementById('open-invite-btn');
    if (openBtn) {
      openBtn.addEventListener('click', openInvitation, { once: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindCoverButton);
  } else {
    bindCoverButton();
  }
})();

/* ─── AOS (Animate on Scroll) ────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (window.AOS) {
    AOS.init({ once: true, offset: 60, easing: 'ease-out-quart' });
  }
});

/* ═══════════════════════════════════════
   FALLING PETALS CANVAS
═══════════════════════════════════════ */
(function initPetals() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;
  canvas.style.pointerEvents = 'none';

  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const COUNT = window.innerWidth < 600 ? 14 : 22;

  class Petal {
    constructor(randomY = false) { this.init(randomY); }

    init(randomY = false) {
      this.x     = Math.random() * W;
      this.y     = randomY ? Math.random() * H : -14;
      this.w     = Math.random() * 10 + 5;
      this.h     = this.w * 0.55;
      this.rot   = Math.random() * 360;
      this.rotSp = (Math.random() - 0.5) * 1.8;
      this.vx    = (Math.random() - 0.5) * 0.8;
      this.vy    = Math.random() * 0.9 + 0.4;
      this.alpha = Math.random() * 0.55 + 0.2;
      const palette = ['#f7d0d0', '#f5c2c2', '#f5e6c8', '#f0c8a0', '#e8d5b0', '#f2d8d8'];
      this.color = palette[Math.floor(Math.random() * palette.length)];
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot * Math.PI / 180);
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, this.w / 2, this.h / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }

    update() {
      this.x   += this.vx;
      this.y   += this.vy;
      this.rot += this.rotSp;
      if (this.y > H + 20) this.init();
    }
  }

  const petals = Array.from({ length: COUNT }, () => new Petal(true));

  function loop() {
    ctx.clearRect(0, 0, W, H);
    petals.forEach(p => { p.draw(); p.update(); });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ═══════════════════════════════════════
   COUNTDOWN TIMER
═══════════════════════════════════════ */
(function initCountdown() {
  const WEDDING = new Date('2027-01-14T10:30:00');
  const els = {
    days:  document.getElementById('cd-days'),
    hours: document.getElementById('cd-hours'),
    mins:  document.getElementById('cd-mins'),
    secs:  document.getElementById('cd-secs'),
  };

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const diff = WEDDING - Date.now();
    if (diff <= 0) {
      Object.values(els).forEach(el => { if (el) el.textContent = '00'; });
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);

    if (els.days)  els.days.textContent  = pad(d);
    if (els.hours) els.hours.textContent = pad(h);
    if (els.mins)  els.mins.textContent  = pad(m);
    if (els.secs)  els.secs.textContent  = pad(s);
  }

  tick();
  setInterval(tick, 1000);
})();

/* ═══════════════════════════════════════
   TEXT CHAT BOT
═══════════════════════════════════════ */
const voiceBot = (() => {
  let panelOpen = false;

  function toggle() {
    panelOpen = !panelOpen;
    const panel = document.getElementById('bot-panel');
    const badge = document.querySelector('.bot-badge');
    if (panel) panel.classList.toggle('open', panelOpen);
    if (badge) badge.style.display = panelOpen ? 'none' : '';
  }

  async function sendMessage(text) {
    if (!text.trim()) return;

    const input = document.getElementById('bot-input');
    if (input) input.value = '';

    appendMsg(text, 'user');
    showTyping(true);

    try {
      const res = await fetch('/api/ask', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ question: text }),
      });
      const data = await res.json();
      showTyping(false);

      if (data.error) {
        appendMsg('Sorry, I ran into an issue: ' + data.error, 'bot');
        return;
      }

      appendMsg(data.text, 'bot');
    } catch (err) {
      showTyping(false);
      appendMsg('Unable to reach the assistant. Please try again.', 'bot');
    }
  }

  function appendMsg(text, role) {
    const chat = document.getElementById('chat-messages');
    if (!chat) return null;

    const wrap = document.createElement('div');
    wrap.className = `msg ${role}`;

    const av = document.createElement('div');
    av.className = 'msg-av';
    if (role === 'bot') av.innerHTML = '<i class="fas fa-star-and-crescent"></i>';

    const bbl = document.createElement('div');
    bbl.className = 'msg-bbl';

    const p = document.createElement('p');
    p.textContent = text;
    bbl.appendChild(p);

    if (role === 'user') {
      wrap.appendChild(bbl);
      wrap.appendChild(av);
    } else {
      wrap.appendChild(av);
      wrap.appendChild(bbl);
    }

    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
    return wrap;
  }

  function showTyping(show) {
    const el = document.getElementById('bot-typing');
    if (el) el.style.display = show ? 'flex' : 'none';
  }

  document.addEventListener('DOMContentLoaded', () => {
    const sendBtn = document.getElementById('send-btn');
    const input   = document.getElementById('bot-input');

    sendBtn?.addEventListener('click', () => sendMessage(input.value));
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMessage(input.value);
    });
  });

  return { toggle, sendMessage };
})();
