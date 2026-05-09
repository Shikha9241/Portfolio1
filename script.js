/* ============================================================
   PORTFOLIO — script.js
   ============================================================ */

'use strict';

/* ── Helpers ────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── Navbar scroll effect ──────────────────────────────── */
const navbar = $('#navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── Hamburger menu toggle ─────────────────────────────── */
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

// Close menu on link click
$$('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ── Active nav link on scroll ─────────────────────────── */
const sections = $$('section[id]');
const navLinksArr = $$('.nav-link');

function updateActiveLink() {
  const scrollY = window.scrollY + 100;
  sections.forEach(sec => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    const id = sec.getAttribute('id');
    if (scrollY >= top && scrollY < top + height) {
      navLinksArr.forEach(l => l.classList.remove('active'));
      const match = navLinksArr.find(l => l.getAttribute('href') === `#${id}`);
      if (match) match.classList.add('active');
    }
  });
}
window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();

/* ── Reveal on scroll (IntersectionObserver) ───────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Trigger skill bars if inside skills section
      if (entry.target.closest('#skills')) {
        animateBarsIn(entry.target);
      }
    }
  });
}, { threshold: 0.15 });

$$('.reveal').forEach(el => revealObserver.observe(el));

/* ── Skill bar animation ───────────────────────────────── */
function animateBarsIn(container) {
  // Animate bars in currently visible skill tab
  const visibleTab = $('.skill-tab:not(.hidden)');
  if (!visibleTab) return;
  $$('.skill-bar-item', visibleTab).forEach(item => {
    const pct = item.getAttribute('data-pct') + '%';
    const fill = $('.bar-fill', item);
    if (fill) setTimeout(() => { fill.style.width = pct; }, 100);
  });
}

// Also re-run bars when tab switches (see below)
function animateCurrentTab() {
  const visibleTab = $('.skill-tab:not(.hidden)');
  if (!visibleTab) return;
  // Reset then animate
  $$('.bar-fill', visibleTab).forEach(f => f.style.width = '0');
  setTimeout(() => {
    $$('.skill-bar-item', visibleTab).forEach(item => {
      const pct = item.getAttribute('data-pct') + '%';
      const fill = $('.bar-fill', item);
      if (fill) fill.style.width = pct;
    });
  }, 80);
}

/* ── Skill category tabs ───────────────────────────────── */
$$('.skill-category').forEach(cat => {
  cat.addEventListener('click', () => {
    const tab = cat.getAttribute('data-tab');

    // Update active category
    $$('.skill-category').forEach(c => c.classList.remove('active'));
    cat.classList.add('active');

    // Show correct tab
    $$('.skill-tab').forEach(t => t.classList.add('hidden'));
    const target = $(`#tab-${tab}`);
    if (target) {
      target.classList.remove('hidden');
      animateCurrentTab();
    }
  });
});

// Init bars on page load (if skills section visible) — fallback
window.addEventListener('load', () => {
  const skillsSection = $('#skills');
  if (skillsSection) {
    const rect = skillsSection.getBoundingClientRect();
    if (rect.top < window.innerHeight) animateCurrentTab();
  }
});

/* ── Achievements interactive list ────────────────────── */
$$('.achieve-item').forEach(item => {
  item.addEventListener('click', () => {
    const id = item.getAttribute('data-id');

    $$('.achieve-item').forEach(i => i.classList.remove('active'));
    $$('.achieve-card').forEach(c => c.classList.add('hidden'));

    item.classList.add('active');
    const card = $(`#card-${id}`);
    if (card) card.classList.remove('hidden');
  });
});

/* ── Contact form validation ───────────────────────────── */
const form = $('#contactForm');
const nameInput = $('#name');
const emailInput = $('#email');
const messageInput = $('#message');
const nameError = $('#nameError');
const emailError = $('#emailError');
const messageError = $('#messageError');

function clearErrors() {
  [nameError, emailError, messageError].forEach(e => e.textContent = '');
  [nameInput, emailInput, messageInput].forEach(i => i.classList.remove('error'));
}

function validateEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  clearErrors();
  let valid = true;

  if (!nameInput.value.trim()) {
    nameError.textContent = 'Please enter your name.';
    nameInput.classList.add('error');
    valid = false;
  }
  if (!emailInput.value.trim()) {
    emailError.textContent = 'Please enter your email.';
    emailInput.classList.add('error');
    valid = false;
  } else if (!validateEmail(emailInput.value.trim())) {
    emailError.textContent = 'Please enter a valid email address.';
    emailInput.classList.add('error');
    valid = false;
  }
  if (!messageInput.value.trim()) {
    messageError.textContent = 'Please enter a message.';
    messageInput.classList.add('error');
    valid = false;
  } else if (messageInput.value.trim().length < 10) {
    messageError.textContent = 'Message is too short (min 10 characters).';
    messageInput.classList.add('error');
    valid = false;
  }

  if (!valid) return;

  // Simulate submission success
  const btnText = form.querySelector('.btn-text');
  const btnSuccess = form.querySelector('.btn-success');
  const submitBtn = form.querySelector('[type="submit"]');

  submitBtn.disabled = true;
  btnText.classList.add('hidden');
  btnSuccess.classList.remove('hidden');

  // Reset after 3s
  setTimeout(() => {
    form.reset();
    submitBtn.disabled = false;
    btnText.classList.remove('hidden');
    btnSuccess.classList.add('hidden');
  }, 3000);
});

// Live clear error on input

[nameInput, emailInput, messageInput].forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('error');
    const errId = input.id + 'Error';
    const err = document.getElementById(errId);
    if (err) err.textContent = '';
  });
});

/* ── Smooth scroll for anchor links ────────────────────── */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = $(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement)
      .getPropertyValue('--nav-h') || '72', 10);
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── Hero entrance animation ───────────────────────────── */
window.addEventListener('load', () => {
  $$('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 200 + i * 160);
  });
});

/* ── Parallax on hero bg text ──────────────────────────── */
const heroBgText = $('.hero-bg-text');
if (heroBgText) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroBgText.style.transform = `translate(-50%, calc(-50% + ${y * 0.25}px))`;
  }, { passive: true });
}
