// Preloader hide on load with quick fallback
const preloader = document.getElementById('preloader');
function hidePreloader() {
  if (preloader && !preloader.classList.contains('hidden')) {
    preloader.classList.add('hidden');
  }
}
window.addEventListener('load', hidePreloader);
setTimeout(hidePreloader, 1200);

// Initialize AOS safely (and ensure sections stay visible if CDN fails)
if (typeof AOS !== 'undefined') {
  AOS.init({
    duration: 550,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
  });
} else {
  document.querySelectorAll('[data-aos]').forEach((el) => {
    el.classList.add('aos-animate');
    el.removeAttribute('data-aos');
  });
}

// Split Hero typography into individual jello-hover characters
function buildJelloChars(elementId, className) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const text = el.textContent.trim();
  el.textContent = '';

  const words = text.split(' ');
  words.forEach((word, wordIdx) => {
    const wordSpan = document.createElement('span');
    wordSpan.style.display = 'inline-flex';
    wordSpan.style.whiteSpace = 'nowrap';

    for (const ch of word) {
      const p = document.createElement('p');
      p.className = className;
      p.textContent = ch;
      wordSpan.appendChild(p);
    }

    el.appendChild(wordSpan);
    if (wordIdx < words.length - 1) {
      const space = document.createElement('span');
      space.innerHTML = '&nbsp;';
      el.appendChild(space);
    }
  });
}

buildJelloChars('hello-friend', 'jello');
buildJelloChars('name', 'jello');
buildJelloChars('work', 'jello1');

// Custom Dual-Ring Cursor
const cursorInner = document.getElementById('cursor-inner');
const cursorOuter = document.getElementById('cursor-outer');

if (cursorInner && cursorOuter) {
  window.addEventListener('mousemove', (e) => {
    const { clientX: x, clientY: y } = e;
    cursorInner.style.left = `${x}px`;
    cursorInner.style.top = `${y}px`;

    cursorOuter.animate(
      { left: `${x}px`, top: `${y}px` },
      { duration: 180, fill: 'forwards' }
    );
  });

  document.querySelectorAll('a, button, label, .hover-target').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursorInner.classList.add('hover');
      cursorOuter.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
      cursorInner.classList.remove('hover');
      cursorOuter.classList.remove('hover');
    });
  });
}

// Settings Drawer, Light Mode, & Web Audio Chime
const settingToggle = document.getElementById('switchforsetting');
const settingContainer = document.getElementById('setting-container');
const visualModeToggle = document.getElementById('switchforvisualmode');
const soundToggle = document.getElementById('switchforsound');
const soundContainer = document.querySelector('.soundtogglebuttoncontainer');

let soundEnabled = false;
let audioCtx = null;

function playChime(freq = 540) {
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, audioCtx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.14);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

if (settingToggle && settingContainer) {
  settingToggle.addEventListener('change', () => {
    settingContainer.classList.toggle('settingactivate', settingToggle.checked);
    playChime(480);
  });
}

if (visualModeToggle) {
  const savedTheme = localStorage.getItem('apoorwa-theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    visualModeToggle.checked = true;
  }

  visualModeToggle.addEventListener('change', () => {
    const isLight = visualModeToggle.checked;
    document.body.classList.toggle('light-mode', isLight);
    localStorage.setItem('apoorwa-theme', isLight ? 'light' : 'dark');
    playChime(isLight ? 660 : 420);
  });
}

if (soundToggle && soundContainer) {
  soundToggle.addEventListener('change', () => {
    soundEnabled = soundToggle.checked;
    soundContainer.classList.toggle('sound-active', soundEnabled);
    if (soundEnabled) playChime(620);
  });
}

document.querySelectorAll('a, button').forEach((el) => {
  el.addEventListener('click', () => playChime(580));
});

// Mobile Hamburger Drawer
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobiletogglemenu');

function closeMobileMenu() {
  if (!hamburger || !mobileMenu) return;
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.remove('show-toggle-menu');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('show-toggle-menu');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
}

// Scroll Spy & Back-To-Top Button
const sections = document.querySelectorAll('main section[id]');
const desktopNavItems = document.querySelectorAll('.navbar-tabs-ul li');
const mobileNavItems = document.querySelectorAll('.mobile-navbar-tabs-li');
const backToTopBtn = document.getElementById('backtotopbutton');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  if (backToTopBtn) {
    backToTopBtn.style.display = scrollY > 400 ? 'block' : 'none';
  }

  let currentId = 'home';
  sections.forEach((sec) => {
    const top = sec.offsetTop - 220;
    if (scrollY >= top) {
      currentId = sec.getAttribute('id');
    }
  });

  desktopNavItems.forEach((li) => {
    li.classList.toggle('activeThistab', li.dataset.section === currentId);
  });

  mobileNavItems.forEach((li) => {
    li.classList.toggle('activeThismobiletab', li.dataset.section === currentId);
  });
});

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Open Printable Resume Page
function openResume() {
  window.open('resume.html', '_blank', 'noopener');
}

// Interactive Footer Avatar Eye Tracking (just like jayasankar.me)
const footerPupils = document.querySelectorAll('.footer-pupil');
if (footerPupils.length > 0) {
  let mouseXStart = 0;
  let mouseYStart = 0;

  window.addEventListener('mousemove', (e) => {
    const xPct = (e.clientX / window.innerWidth - 0.5) * 44;
    const yPct = (e.clientY / window.innerHeight - 0.5) * 30;
    mouseXStart = Math.max(-24, Math.min(24, xPct));
    mouseYStart = Math.max(-18, Math.min(14, yPct));

    footerPupils.forEach((pupil) => {
      pupil.style.transform = `translate3d(${mouseXStart}%, ${mouseYStart}%, 0)`;
    });
  });
}

// Disable right-click context menu on avatar/images like jayasankar.me
document.querySelectorAll('img').forEach((img) => {
  img.addEventListener('contextmenu', (e) => e.preventDefault());
});

// Project Details Modal
const projectDetails = {
  'voice-editor': {
    badge: 'Mar 2026 • AI & Developer Tool',
    title: 'Voice Controlled Code Editor',
    stack: 'React.js • JavaScript (ES6+) • Web Speech API • Groq API • CSS3',
    points: [
      'Developed a voice-controlled multi-file code editor using the Web Speech API for real-time speech-to-code transcription and hands-free programming.',
      'Integrated Groq API for AI-powered code generation, debugging assistance, and intelligent coding support to improve development efficiency.',
      'Built a responsive and user-friendly interface with multi-file editing support, enhancing accessibility, productivity, and overall user experience.',
    ],
  },
  'crm-system': {
    badge: 'July 2025 • Full-Stack MERN',
    title: 'Customer Relationship Management (CRM) System',
    stack: 'React.js • Node.js • Express.js • MongoDB • JWT • Chakra UI',
    points: [
      'Designed and developed a scalable full-stack CRM application to manage clients and track sales pipelines, improving operational efficiency and customer strategies.',
      'Engineered secure JWT authentication, interactive dashboards, and dynamic lead tracking for real-time insights and data-driven decisions.',
      'Utilized RESTful APIs, Chakra UI, Git/GitHub, and Postman for efficient development, testing, and deployment.',
    ],
  },
  'ehealth-system': {
    badge: 'July 2025 • Healthcare Backend & Full-Stack',
    title: 'E-Health Appointment System',
    stack: 'React.js • Node.js • MongoDB • Mongoose • Tailwind CSS • RESTful APIs',
    points: [
      'Designed and developed secure backend APIs for an online healthcare platform, enabling patient registration, doctor management, and appointment scheduling with robust authentication.',
      'Implemented JWT-based security protocols to ensure safe access control while maintaining seamless communication between frontend and database layers.',
      'Utilized RESTful APIs, Mongoose for efficient database modeling, and Postman for thorough testing to deliver reliable and high-performance backend services.',
    ],
  },
};

const modal = document.getElementById('preview-modal');
const modalBadge = document.getElementById('modal-badge');
const modalTitle = document.getElementById('modal-title');
const modalStack = document.getElementById('modal-stack');
const modalPoints = document.getElementById('modal-points');
const modalClose = document.getElementById('modal-close');

function openProjectPreview(event, key) {
  event.preventDefault();
  const data = projectDetails[key];
  if (!data || !modal) return;

  modalBadge.textContent = data.badge;
  modalTitle.textContent = data.title;
  modalStack.textContent = data.stack;
  modalPoints.innerHTML = data.points.map((pt) => `<li>${pt}</li>`).join('');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeProjectModal() {
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

if (modalClose && modal) {
  modalClose.addEventListener('click', closeProjectModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeProjectModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });
}
