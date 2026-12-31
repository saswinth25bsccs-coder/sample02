import './style.css';
import { Sonifier } from './audio/sonifier';
import { SpeechFeedback } from './audio/speech';
import { GRAPH_PRESETS } from './graph/presets';
import { TouchGraphCanvas } from './graph/canvas';
import { ThemeToggle } from './components/ThemeToggle';
import { ControlBar } from './components/ControlBar';
import { Dashboard } from './components/Dashboard';
import { AudioPlayer } from './components/AudioPlayer';
import { RouterService } from './services/routerService';
import { AiExplanationService } from './services/aiExplanationService';

const presetSelect = document.getElementById('preset-select') as HTMLSelectElement;
const audioBtn = document.getElementById('btn-audio-toggle') as HTMLButtonElement;
const speechBtn = document.getElementById('btn-speech-toggle') as HTMLButtonElement;
const describeBtn = document.getElementById('btn-describe') as HTMLButtonElement;
const themeBtn = document.getElementById('btn-theme-toggle') as HTMLButtonElement;
const getStartedBtn = document.getElementById('btn-get-started') as HTMLButtonElement;
const canvasEl = document.getElementById('graph-canvas') as HTMLCanvasElement;
const readoutEl = document.getElementById('live-readout') as HTMLElement;

const sonifier = new Sonifier();
const speech = new SpeechFeedback();

new ThemeToggle(themeBtn, speech);

let currentPreset = GRAPH_PRESETS[0];
const graphCanvas = new TouchGraphCanvas(canvasEl, readoutEl, currentPreset, sonifier, speech);
const playerContainer = document.getElementById('audio-player') as HTMLElement;
const playerStatusEl = document.getElementById('player-current-point') as HTMLElement;
const audioPlayer = new AudioPlayer(playerContainer, playerStatusEl, sonifier, speech, currentPreset, (pt) => {
  graphCanvas.selectPoint(pt);
});

const router = new RouterService('/');
const mobileMenuBtn = document.getElementById('btn-mobile-menu') as HTMLButtonElement | null;
const mainNav = document.getElementById('main-nav') as HTMLElement | null;
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
const pageSections = Array.from(document.querySelectorAll<HTMLElement>('[data-page]'));
const landingInfoSections = Array.from(document.querySelectorAll<HTMLElement>('.app-main > .info-section:not([data-page])'));

function closeMobileMenu(): void {
  if (mainNav && mobileMenuBtn) {
    mainNav.classList.remove('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }
}

if (mobileMenuBtn && mainNav) {
  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
      closeMobileMenu();
      mobileMenuBtn.focus();
    }
  });
}

function showPage(pageName: string, activePath: string, announcement: string): void {
  pageSections.forEach((sec) => {
    sec.hidden = sec.dataset.page !== pageName;
  });
  landingInfoSections.forEach((sec) => {
    sec.hidden = pageName !== 'home';
  });
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === activePath) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  closeMobileMenu();
  if (pageName === 'graph-analysis') {
    graphCanvas.resize();
  }
  speech.speak(announcement);
}

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const href = link.getAttribute('href') ?? '/';
    router.navigate(href);
  });
});

router.register('/', () => showPage('home', '/', 'Home page'));
router.register('/dashboard', () => showPage('dashboard', '/dashboard', 'Student Dashboard'));
router.register('/graph-analysis', () => showPage('graph-analysis', '/graph-analysis', 'Graph Analysis'));
router.register('/help', () => showPage('help', '/help', 'Help and Keyboard Guide'));
router.register('/about', () => showPage('about', '/about', 'About Sparsh'));
router.start();

getStartedBtn.addEventListener('click', () => {
  router.navigate('/graph-analysis');
  canvasEl.focus({ preventScroll: true });
  const msg = `Interactive graph ready. ${currentPreset.name}. Touch and drag or use Left and Right arrow keys to explore.`;
  readoutEl.textContent = msg;
  speech.speak(msg);
});

new ControlBar(presetSelect, audioBtn, speechBtn, describeBtn, GRAPH_PRESETS, {
  onPresetChange: (preset) => {
    currentPreset = preset;
    graphCanvas.setPreset(currentPreset);
    audioPlayer.setPreset(currentPreset);
    const msg = `${currentPreset.name}. ${currentPreset.description}`;
    readoutEl.textContent = msg;
    speech.speak(msg);
  },
  onToggleAudio: () => {
    const next = !sonifier.isEnabled();
    sonifier.setEnabled(next);
    speech.speak(`Sound ${next ? 'enabled' : 'disabled'}`);
    return next;
  },
  onToggleSpeech: () => {
    const next = !speech.isEnabled();
    speech.setEnabled(next);
    if (next) speech.speak('Speech enabled');
    return next;
  },
  onDescribe: () => {
    const msg = `${currentPreset.name}. ${currentPreset.description}`;
    readoutEl.textContent = msg;
    speech.speak(msg);
  },
});

const aiExplainer = new AiExplanationService();
const explainBtn = document.getElementById('btn-explain-trends') as HTMLButtonElement | null;
const trendExplanationEl = document.getElementById('trend-explanation') as HTMLElement | null;

if (explainBtn && trendExplanationEl) {
  explainBtn.addEventListener('click', async () => {
    explainBtn.disabled = true;
    explainBtn.setAttribute('aria-busy', 'true');
    trendExplanationEl.textContent = 'Analyzing trends...';
    const result = await aiExplainer.explain(currentPreset);
    trendExplanationEl.textContent = result.text;
    speech.speak(result.text);
    explainBtn.disabled = false;
    explainBtn.removeAttribute('aria-busy');
  });
}

new Dashboard(sonifier, speech, (customPreset) => {
  currentPreset = customPreset;
  graphCanvas.setPreset(currentPreset);
  audioPlayer.setPreset(currentPreset);
  readoutEl.textContent = `${currentPreset.name}. ${currentPreset.description}`;
  canvasEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
