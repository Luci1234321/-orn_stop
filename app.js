import { marked } from './vendor/marked.esm.js';
import DOMPurify from './vendor/purify.es.mjs';

/* --------------------------------------------------------------------------
   Konfiguration & Zustand
   -------------------------------------------------------------------------- */

const STORAGE_KEYS = {
  appearance: 'ausweg.appearance.v1',
  plan: 'ausweg.plan.v1',
  draft: 'ausweg.draft.v1',
  tasks: 'ausweg.tasks.v1',
  profile: 'ausweg.profile.v1',
  ifthen: 'ausweg.ifthen.v1',
  daily: 'ausweg.daily.v1',
  dailyDraft: 'ausweg.dailyDraft.v1',
  weeklyDraft: 'ausweg.weeklyDraft.v1',
  reviews: 'ausweg.reviews.v1',
  emergency: 'ausweg.emergency.v1',
  relapse: 'ausweg.relapse.v1',
  reminder: 'ausweg.reminder.v1',
  reminders: 'ausweg.reminders.v1',
  urges: 'ausweg.urges.v1',
  milestone: 'ausweg.milestone.v1',
  wins: 'ausweg.wins.v1',
};

const GOALS = ['7 Tage', '30 Tage', 'Dauerhaft', 'Eigener Rahmen'];
const DEFAULT_WHY = 'Ich will Nähe, Energie und Selbstachtung – nicht nur zehn Minuten Reiz.';
const DEFAULT_VISION = 'Zeichne dir ein konkretes Bild: Wie fühlst du dich, wie lebst du, mit wem bist du, wenn du sechs Monate dranbleibst?';
const DEFAULT_SENTENCE = 'Ich wähle jetzt meinen Plan, nicht den Reflex.';
const DEFAULT_NOTFALL_EXITS = [
  'Aufstehen und das Gerät weglegen',
  'Langsam atmen und den Drang benennen',
  '10 Minuten etwas anderes tun',
];
const TRIGGER_TAGS = [
  { id: 'evening', label: 'abends' },
  { id: 'alone', label: 'allein' },
  { id: 'tired', label: 'müde' },
  { id: 'stressed', label: 'gestresst' },
  { id: 'bored', label: 'Langeweile' },
  { id: 'phone', label: 'Handy in der Hand' },
];

const WIN_TAGS = [
  { id: 'sleep', label: 'Schlaf' },
  { id: 'focus', label: 'Fokus' },
  { id: 'mood', label: 'Stimmung' },
  { id: 'relationship', label: 'Beziehung' },
  { id: 'energy', label: 'Energie' },
  { id: 'confidence', label: 'Selbstvertrauen' },
];

const APP_VERSION = '1.3.0';
const UPDATE_REPO = '';

const IFTHEN_EXAMPLES = [
  {
    when: 'ich abends allein im Bett liege und mein Handy in der Hand habe',
    then: 'lege ich das Handy auf den Flur und lese zehn Seiten',
  },
  {
    when: 'ich nach der Arbeit gestresst bin und mein Kopf abschalten will',
    then: 'gehe ich erst 15 Minuten spazieren, bevor ich ins Internet gehe',
  },
  {
    when: 'ich auf Social Media ein triggerndes Bild sehe',
    then: 'schließe ich die App und rufe einen Freund an',
  },
];

const VIEW_META = {
  overview: { title: 'Überblick' },
  understand: { title: 'Verstehen' },
  plan: { title: 'Dein Plan' },
  sofort: { title: 'Sofort-Hilfe' },
  tools: { title: 'Werkzeuge' },
  sources: { title: 'Quellen & Hilfe' },
  appearance: { title: 'Aussehen' },
  idea: { title: 'Die Idee' },
};

const APPEARANCE_DEFAULTS = {
  mode: 'light',
  colorTheme: 'forest',
  font: 'sans',
  fontSize: 'normal',
  contrast: 'normal',
  motion: 'normal',
  calm: false,
  timerFeedback: false,
};
const APPEARANCE_FIELDS = {
  mode: { input: 'appearanceMode', options: ['light', 'dark', 'system'] },
  colorTheme: { input: 'colorTheme', options: ['forest', 'ocean', 'berry', 'copper'] },
  font: { input: 'appearanceFont', options: ['sans', 'reading'] },
  fontSize: { input: 'appearanceFontSize', options: ['small', 'normal', 'large'] },
  contrast: { input: 'appearanceContrast', options: ['normal', 'high'] },
  motion: { input: 'appearanceMotion', options: ['normal', 'reduced'] },
};
const APPEARANCE_INPUT_TO_KEY = Object.fromEntries(
  Object.entries(APPEARANCE_FIELDS).map(([key, field]) => [field.input, key])
);
const COLOR_THEME_LABELS = { forest: 'Wald', ocean: 'Ozean', berry: 'Beere', copper: 'Kupfer' };

const SECTION_RESOLVERS = [
  { key: 'overview', aliases: ['überblick', 'uberblick', 'overview'] },
  { key: 'understand', aliases: ['verstehen', 'verständnis', 'verstandnis', 'evidenz'] },
  { key: 'plan', aliases: ['dein plan', 'plan', 'fahrplan'] },
  { key: 'sofort', aliases: ['sofort-hilfe', 'sofort hilfe', 'soforthilfe', 'sofort', 'notfall'] },
  { key: 'tools', aliases: ['werkzeuge', 'werkzeug', 'tools'] },
  { key: 'sources', aliases: ['quellen & hilfe', 'quellen und hilfe', 'quellen', 'hilfe', 'sources'] },
];

const URGE_TOTAL_SECONDS = 90;
const RING_CIRCUMFERENCE = 590.62;
const SIDEBAR_RING_CIRCUMFERENCE = 113.1;
const LOCAL_REMINDER_IDS = { daily: 4101, urge: 4102 };
const LOCAL_REMINDER_FIRED_KEY = 'ausweg.remindersFired.v1';
const WEEKLY_AUTO_KEY = 'ausweg.weeklyAuto.v1';
const LOCK_KEY = 'ausweg.lock.v1';
const WEEKDAYS_DE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

const state = {
  appearance: normalizeAppearance(loadJSON(STORAGE_KEYS.appearance, null)),
  originalPlan: '',
  plan: '',
  tasks: loadJSON(STORAGE_KEYS.tasks, {}),
  profile: normalizeProfile(loadJSON(STORAGE_KEYS.profile, null)),
  ifthen: normalizeIfThen(loadJSON(STORAGE_KEYS.ifthen, null)),
  daily: normalizeDaily(loadJSON(STORAGE_KEYS.daily, null)),
  reviews: normalizeReviews(loadJSON(STORAGE_KEYS.reviews, null)),
  emergency: normalizeEmergency(loadJSON(STORAGE_KEYS.emergency, null)),
  relapses: normalizeRelapses(loadJSON(STORAGE_KEYS.relapse, null)),
  reminder: normalizeReminder(loadJSON(STORAGE_KEYS.reminder, null)),
  reminders: normalizeReminders(loadJSON(STORAGE_KEYS.reminders, null)),
  urges: normalizeUrges(loadJSON(STORAGE_KEYS.urges, null)),
  milestone: normalizeMilestone(loadJSON(STORAGE_KEYS.milestone, null)),
  wins: normalizeWins(loadJSON(STORAGE_KEYS.wins, null)),
  activeView: 'overview',
};

const urgeState = {
  started: false,
  running: false,
  completed: false,
  captureAvailable: false,
  elapsed: 0,
  startedAt: 0,
  intervalId: null,
};

let lastFocusedElement = null;
let profileStatusTimer = null;
let toastTimer = null;
let audioContext = null;
let pendingImportMode = 'merge';
let updateBannerMode = 'reload';
let updateBannerUrl = '';
let updateBannerKey = '';
let updateBannerApkUrl = '';
let updateBannerBusy = false;
let webReminderInterval = null;
let appLocked = false;
let lockBusy = false;
let lockHiddenAt = 0;
let lockEnabled = false;

/* --------------------------------------------------------------------------
   Helfer
   -------------------------------------------------------------------------- */

function $(selector, root = document) {
  return root.querySelector(selector);
}

function $all(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Speicher kann blockiert sein, die App funktioniert dann ohne Persistenz. */
  }
}

function saveText(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignorieren */
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignorieren */
  }
}

function normalizeProfile(value) {
  const base = { goal: '30 Tage', startDate: todayISO(), why: '', vision: '', sentence: '' };
  if (!value || typeof value !== 'object') return base;
  return {
    goal: GOALS.includes(value.goal) ? value.goal : base.goal,
    startDate: /^\d{4}-\d{2}-\d{2}$/.test(String(value.startDate || '')) ? value.startDate : base.startDate,
    why: String(value.why || '').slice(0, 240),
    vision: String(value.vision || '').slice(0, 280),
    sentence: String(value.sentence || '').slice(0, 120),
  };
}

function normalizeIfThen(value) {
  const source = Array.isArray(value) ? value : [];
  return Array.from({ length: 3 }, (_, index) => {
    const row = source[index] && typeof source[index] === 'object' ? source[index] : {};
    return {
      when: String(row.when || '').slice(0, 220),
      then: String(row.then || '').slice(0, 220),
    };
  });
}

function normalizeReviews(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === 'object')
    .slice(0, 8)
    .map((item) => ({
      id: Number(item.id) || Date.now() + Math.random(),
      date: String(item.date || ''),
      good: String(item.good || '').slice(0, 600),
      hard: String(item.hard || '').slice(0, 600),
      change: String(item.change || '').slice(0, 600),
    }));
}

function normalizeTriggers(value) {
  if (!Array.isArray(value)) return [];
  const valid = new Set(TRIGGER_TAGS.map((tag) => tag.id));
  return [...new Set(value)].filter((id) => valid.has(id));
}

function normalizeDaily(value) {
  if (!Array.isArray(value)) return [];
  const byDate = new Map();
  value.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const date = String(item.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const urge = Math.min(10, Math.max(0, Math.round(Number(item.urge) || 0)));
    const sleepRaw = Math.round(Number(item.sleep));
    const sleep = Math.min(5, Math.max(1, Number.isFinite(sleepRaw) ? sleepRaw : 3));
    byDate.set(date, {
      date,
      urge,
      sleep,
      triggers: normalizeTriggers(item.triggers),
      difficult: String(item.difficult || '').slice(0, 280),
      helped: String(item.helped || '').slice(0, 280),
    });
  });
  return Array.from(byDate.values())
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 60);
}

function normalizeEmergency(value) {
  const source = value && typeof value === 'object' ? value : {};
  const exits = Array.isArray(source.exits) ? source.exits : DEFAULT_NOTFALL_EXITS;
  return {
    exits: Array.from({ length: 3 }, (_, index) => String(exits[index] || '').slice(0, 140)),
  };
}

function normalizeRelapses(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === 'object')
    .slice(0, 20)
    .map((item) => ({
      id: Number(item.id) || Date.now() + Math.random(),
      date: String(item.date || '').slice(0, 80),
      what: String(item.what || '').slice(0, 280),
      trigger: String(item.trigger || '').slice(0, 220),
      next: String(item.next || '').slice(0, 220),
    }));
}

function normalizeReminder(value) {
  const time = String((value && value.time) || '');
  return { time: /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '20:00' };
}

function normalizeReminders(value) {
  const source = value && typeof value === 'object' ? value : {};
  const validTime = (time, fallback) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time || '')) ? String(time) : fallback);
  return {
    dailyEnabled: Boolean(source.dailyEnabled),
    dailyTime: validTime(source.dailyTime, '20:00'),
    urgeEnabled: Boolean(source.urgeEnabled),
    urgeTime: validTime(source.urgeTime, '18:00'),
  };
}

function normalizeMilestone(value) {
  const source = value && typeof value === 'object' ? value : {};
  return { acknowledgedKey: String(source.acknowledgedKey || '').slice(0, 120) };
}

function normalizeUrges(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === 'object')
    .slice(0, 30)
    .map((item) => {
      const time = String(item.time || '');
      const strengthRaw = Math.round(Number(item.strength));
      return {
        id: Number(item.id) || Date.now() + Math.random(),
        time: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time) ? time : '',
        strength: Math.min(10, Math.max(0, Number.isFinite(strengthRaw) ? strengthRaw : 5)),
        trigger: String(item.trigger || '').slice(0, 220),
        helped: String(item.helped || '').slice(0, 220),
      };
    })
    .sort((a, b) => b.time.localeCompare(a.time));
}

function normalizeWinTags(value) {
  if (!Array.isArray(value)) return [];
  const valid = new Set(WIN_TAGS.map((tag) => tag.id));
  return [...new Set(value)].filter((id) => valid.has(id));
}

function normalizeWins(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === 'object')
    .slice(0, 30)
    .map((item) => {
      const date = String(item.date || '');
      return {
        id: Number(item.id) || Date.now() + Math.random(),
        date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayISO(),
        tags: normalizeWinTags(item.tags),
        text: String(item.text || '').slice(0, 280),
      };
    })
    .filter((item) => item.text.trim())
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

function normalizeAppearance(value) {
  const source = value && typeof value === 'object' ? value : {};
  const normalized = { ...APPEARANCE_DEFAULTS, calm: Boolean(source.calm), timerFeedback: Boolean(source.timerFeedback) };
  Object.entries(APPEARANCE_FIELDS).forEach(([key, field]) => {
    normalized[key] = field.options.includes(source[key]) ? source[key] : APPEARANCE_DEFAULTS[key];
  });
  return normalized;
}

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function getDayNumber(startDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(startDate || ''))) return 1;
  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - start) / 86400000) + 1;
  return Math.max(1, diff);
}

function quote(text) {
  return `„${text}“`;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function hashString(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function debounce(callback, delay) {
  let timeoutId = null;
  return (...args) => {
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => callback(...args), delay);
  };
}

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3400);
}

function jumpToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.style.scrollBehavior = previous;
}

/* --------------------------------------------------------------------------
   Markdown
   -------------------------------------------------------------------------- */

marked.use({
  gfm: true,
  breaks: false,
  renderer: {
    checkbox({ checked }) {
      return `<span class="task-marker" data-checked="${checked ? 'true' : 'false'}"></span> `;
    },
  },
});

function resolveSectionKey(title) {
  const normalized = String(title)
    .toLowerCase()
    .replace(/^\s*\d+\s*[.)·:\-–—]*\s*/, '')
    .replace(/[#*_`]/g, '')
    .trim();

  for (const resolver of SECTION_RESOLVERS) {
    for (const alias of resolver.aliases) {
      if (normalized === alias || normalized.startsWith(`${alias} `) || normalized.startsWith(`${alias}:`)) {
        return resolver.key;
      }
    }
  }
  return null;
}

function splitPlan(markdown) {
  const sections = { overview: '', understand: '', plan: '', sofort: '', tools: '', sources: '' };
  const lines = String(markdown || '').split(/\r?\n/);
  let currentKey = null;
  let buffer = [];

  const flush = () => {
    if (currentKey) {
      sections[currentKey] = sections[currentKey]
        ? `${sections[currentKey]}\n\n${buffer.join('\n')}`
        : buffer.join('\n');
    }
    buffer = [];
  };

  for (const line of lines) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      flush();
      const key = resolveSectionKey(heading[1]);
      if (key) {
        currentKey = key;
      } else {
        currentKey = 'overview';
        buffer.push(`## ${heading[1]}`);
      }
    } else if (currentKey) {
      buffer.push(line);
    }
  }
  flush();

  return sections;
}

function renderMarkdownInto(element, markdown) {
  if (!element) return;
  if (!markdown || !markdown.trim()) {
    element.innerHTML = '<p class="loading-state">Dieser Bereich ist in deiner plan.md noch leer.</p>';
    return;
  }

  const rawHtml = marked.parse(markdown);
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ['data-checked', 'target'],
    USE_PROFILES: { html: true },
  });
  element.innerHTML = cleanHtml;

  $all('a[href]', element).forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (/^https?:\/\//i.test(href)) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });

  $all('table', element).forEach((table) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrap';
    table.parentNode.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });

  $all('h3, h4', element).forEach((heading) => {
    if (!heading.id) heading.id = slugify(heading.textContent);
  });

  setupTaskMarkers(element);
}

function setupTaskMarkers(root) {
  const markers = $all('.task-marker', root);
  const occurrences = new Map();

  markers.forEach((marker) => {
    const item = marker.closest('li');
    if (!item) return;

    const nextNode = marker.nextSibling;
    if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
      nextNode.textContent = nextNode.textContent.replace(/^\s+/, '');
    }
    marker.remove();

    const text = item.textContent.replace(/\s+/g, ' ').trim();
    const baseHash = hashString(text);
    const count = occurrences.get(baseHash) || 0;
    occurrences.set(baseHash, count + 1);
    const taskId = count === 0 ? baseHash : `${baseHash}-${count}`;
    const isDone = Boolean(state.tasks[taskId]);

    item.classList.add('task-item');
    item.dataset.taskId = taskId;
    if (isDone) item.classList.add('is-done');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'task-check';
    button.dataset.taskId = taskId;
    button.setAttribute('aria-pressed', isDone ? 'true' : 'false');
    button.setAttribute('aria-label', isDone ? `Erledigt: ${text}. Zum Zurücksetzen klicken.` : `Als erledigt markieren: ${text}`);

    item.prepend(button);
    item.parentElement?.classList.add('task-list');
  });
}

/* --------------------------------------------------------------------------
   Plan-Darstellung
   -------------------------------------------------------------------------- */

function phaseChipData(heading) {
  const text = heading.textContent.replace(/\s+/g, ' ').trim();
  const phaseMatch = text.match(/^Phase\s+(\d+)\s*[—–-]\s*(.+)$/i);

  if (phaseMatch) {
    const number = phaseMatch[1];
    const rest = phaseMatch[2].replace(/\([^)]*\)/g, '').trim();
    const afterColon = rest.includes(':') ? rest.split(':').slice(1).join(':').trim() : rest;
    return { index: `PHASE ${number}`, label: afterColon || rest, special: false };
  }

  if (/^7-Tage/i.test(text)) {
    return { index: 'START', label: '7-Tage-Plan', special: true };
  }

  return { index: 'MEHR', label: text, special: false };
}

function decoratePlan() {
  const container = $('#md-plan');
  const phaseNav = $('#phaseNav');
  if (!container || !phaseNav) return;

  const originalH3s = $all(':scope > h3', container);
  const chips = [];

  originalH3s.forEach((heading, headingIndex) => {
    const block = document.createElement('section');
    block.className = 'phase-block';
    const blockId = heading.id || `phase-${headingIndex + 1}`;
    block.id = blockId;
    heading.removeAttribute('id');

    heading.parentNode.insertBefore(block, heading);
    block.appendChild(heading);

    let next = block.nextSibling;
    while (next && !(next.nodeType === Node.ELEMENT_NODE && next.tagName === 'H3')) {
      const after = next.nextSibling;
      block.appendChild(next);
      next = after;
    }

    const chipData = phaseChipData(heading);
    chips.push({ id: blockId, ...chipData });

    const dayHeadings = $all(':scope > h4', block);
    if (dayHeadings.length > 0) {
      const grid = document.createElement('div');
      grid.className = 'days-grid';

      dayHeadings.forEach((dayHeading, dayIndex) => {
        const card = document.createElement('article');
        card.className = 'day-card';
        const dayNumberMatch = dayHeading.textContent.match(/^Tag\s+(\d+)/i);
        const dayNumber = dayNumberMatch ? dayNumberMatch[1] : String(dayIndex + 1);
        card.id = `tag-${dayNumber}`;
        dayHeading.removeAttribute('id');

        if (dayNumberMatch) {
          const badge = document.createElement('span');
          badge.className = 'day-badge';
          badge.textContent = dayNumber.padStart(2, '0');
          dayHeading.prepend(badge);
        }

        let sibling = dayHeading.nextSibling;
        card.appendChild(dayHeading);
        while (sibling && !(sibling.nodeType === Node.ELEMENT_NODE && sibling.tagName === 'H4')) {
          const after = sibling.nextSibling;
          card.appendChild(sibling);
          sibling = after;
        }
        grid.appendChild(card);
      });

      block.appendChild(grid);
    }
  });

  phaseNav.innerHTML = '';
  chips.forEach((chip) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `phase-chip${chip.special ? ' is-special' : ''}`;
    const number = document.createElement('span');
    number.textContent = chip.index;
    button.appendChild(number);
    button.appendChild(document.createTextNode(chip.label));
    button.addEventListener('click', () => {
      const target = document.getElementById(chip.id);
      target?.scrollIntoView({ behavior: shouldReduceMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    phaseNav.appendChild(button);
  });
}

function renderAll() {
  const sections = splitPlan(state.plan);
  renderMarkdownInto($('#md-overview'), sections.overview);
  renderMarkdownInto($('#md-understand'), sections.understand);
  renderMarkdownInto($('#md-plan'), sections.plan);
  decoratePlan();
  renderMarkdownInto($('#md-sofort'), sections.sofort);
  renderMarkdownInto($('#md-tools'), sections.tools);
  renderMarkdownInto($('#md-sources'), sections.sources);
  updateProgress();
}

function updateProgress() {
  const tasks = $all('.task-check');
  const total = tasks.length;
  const done = tasks.filter((button) => button.getAttribute('aria-pressed') === 'true').length;
  const ratio = total > 0 ? done / total : 0;

  const sidebarCount = $('#sidebarProgressCount');
  const sidebarTotal = $('#sidebarProgressTotal');
  const sidebarBar = $('#sidebarProgressBar');
  const sidebarRing = $('#sidebarRing');
  const planCount = $('#planProgressCount');
  const planTotal = $('#planProgressTotal');
  const planBar = $('#planProgressBar');
  const planHint = $('#planProgressHint');

  if (sidebarCount) sidebarCount.textContent = String(done);
  if (sidebarTotal) sidebarTotal.textContent = `von ${total} Aufgaben`;
  if (sidebarBar) sidebarBar.style.width = `${Math.round(ratio * 100)}%`;
  if (sidebarRing) sidebarRing.style.strokeDashoffset = String(SIDEBAR_RING_CIRCUMFERENCE * (1 - ratio));
  if (planCount) planCount.textContent = String(done);
  if (planTotal) planTotal.textContent = String(total);
  if (planBar) planBar.style.width = `${Math.round(ratio * 100)}%`;

  if (planHint) {
    let hint = 'Wähle eine Aufgabe, die du heute schaffst.';
    if (total === 0) hint = 'In deinem Plan sind noch keine Aufgaben mit Kästchen angelegt.';
    else if (done === total) hint = 'Alles abgehakt. Jetzt zählt die Wiederholung.';
    else if (ratio >= 0.67) hint = 'Fast durch. Die letzten Schritte zählen.';
    else if (ratio >= 0.34) hint = 'Du bist dran. Bleib dran, ohne dich zu hetzen.';
    else if (done > 0) hint = 'Der Anfang ist gemacht. Ein Schritt reicht.';
    planHint.textContent = hint;
  }

  updateTodayFocus();
}

function toggleTask(button) {
  const taskId = button.dataset.taskId;
  if (!taskId) return;

  const isDone = button.getAttribute('aria-pressed') === 'true';
  const nextDone = !isDone;

  if (nextDone) state.tasks[taskId] = true;
  else delete state.tasks[taskId];
  saveJSON(STORAGE_KEYS.tasks, state.tasks);

  const item = button.closest('li');
  const labelBase = item ? item.textContent.replace(/\s+/g, ' ').trim() : 'Aufgabe';
  button.setAttribute('aria-pressed', nextDone ? 'true' : 'false');
  button.setAttribute('aria-label', nextDone ? `Erledigt: ${labelBase}. Zum Zurücksetzen klicken.` : `Als erledigt markieren: ${labelBase}`);
  item?.classList.toggle('is-done', nextDone);

  updateProgress();
}

function resetTasks() {
  const done = $all('.task-check[aria-pressed="true"]').length;
  if (done === 0) {
    showToast('Es gibt noch keine erledigten Aufgaben.');
    return;
  }
  if (!window.confirm('Wirklich alle Häkchen zurücksetzen? Deine übrigen Einträge bleiben erhalten.')) return;
  state.tasks = {};
  saveJSON(STORAGE_KEYS.tasks, state.tasks);
  $all('.task-check').forEach((button) => {
    button.setAttribute('aria-pressed', 'false');
    button.closest('li')?.classList.remove('is-done');
  });
  updateProgress();
  showToast('Fortschritt zurückgesetzt.');
}

/* --------------------------------------------------------------------------
   Aussehen
   -------------------------------------------------------------------------- */

function getResolvedAppearanceMode() {
  if (state.appearance.mode === 'dark' || state.appearance.mode === 'light') {
    return state.appearance.mode;
  }
  const prefersDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

function shouldReduceMotion() {
  const systemReduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return state.appearance.motion === 'reduced' || systemReduced;
}

function syncAppearanceUI() {
  const form = $('#appearanceForm');
  if (!form) return;
  Object.entries(APPEARANCE_FIELDS).forEach(([key, field]) => {
    $all(`input[name="${field.input}"]`, form).forEach((input) => {
      input.checked = input.value === state.appearance[key];
    });
  });
  const calm = $('#appearanceCalm');
  if (calm) calm.checked = Boolean(state.appearance.calm);
  const timerFeedback = $('#appearanceTimerFeedback');
  if (timerFeedback) timerFeedback.checked = Boolean(state.appearance.timerFeedback);
  const label = $('#appearancePreviewLabel');
  if (label) {
    const modeLabel = getResolvedAppearanceMode() === 'dark' ? 'Dunkel' : 'Hell';
    label.textContent = `${modeLabel} · ${COLOR_THEME_LABELS[state.appearance.colorTheme] || 'Wald'}`;
  }
}

function applyAppearance() {
  const root = document.documentElement;
  const appearance = state.appearance;
  const resolvedMode = getResolvedAppearanceMode();
  root.dataset.mode = resolvedMode;
  root.dataset.colorTheme = appearance.colorTheme;
  root.dataset.font = appearance.font;
  root.dataset.fontSize = appearance.fontSize;
  root.dataset.contrast = appearance.contrast;
  root.dataset.motion = appearance.motion;
  root.dataset.calm = appearance.calm ? 'true' : 'false';
  root.style.colorScheme = resolvedMode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolvedMode === 'dark' ? '#0c1512' : '#f4f0e7');
  syncAppearanceUI();
}

function initAppearance() {
  applyAppearance();
  const form = $('#appearanceForm');
  form?.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const { name, value } = target;
    const key = APPEARANCE_INPUT_TO_KEY[name];
    if (key && APPEARANCE_FIELDS[key].options.includes(value)) {
      state.appearance[key] = value;
    } else if (target.id === 'appearanceCalm') {
      state.appearance.calm = target.checked;
    } else if (target.id === 'appearanceTimerFeedback') {
      state.appearance.timerFeedback = target.checked;
    } else {
      return;
    }
    saveJSON(STORAGE_KEYS.appearance, state.appearance);
    applyAppearance();
  });

  $('#resetAppearance')?.addEventListener('click', () => {
    state.appearance = { ...APPEARANCE_DEFAULTS };
    saveJSON(STORAGE_KEYS.appearance, state.appearance);
    applyAppearance();
    showToast('Aussehen auf Standard gesetzt.');
  });

  if (typeof window.matchMedia === 'function') {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = () => {
      if (state.appearance.mode === 'system') applyAppearance();
    };
    if (typeof media.addEventListener === 'function') media.addEventListener('change', handleSystemChange);
    else if (typeof media.addListener === 'function') media.addListener(handleSystemChange);
  }
}

/* --------------------------------------------------------------------------
   Navigation
   -------------------------------------------------------------------------- */

function getViewFromHash() {
  const hash = window.location.hash.replace(/^#/, '').trim();
  return VIEW_META[hash] ? hash : 'overview';
}

function closeSidebar() {
  const sidebar = $('#sidebar');
  const scrim = $('#sidebarScrim');
  const menuButton = $('#mobileMenuBtn');
  sidebar?.classList.remove('is-open');
  scrim?.classList.remove('is-visible');
  menuButton?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

function openSidebar() {
  const sidebar = $('#sidebar');
  const scrim = $('#sidebarScrim');
  const menuButton = $('#mobileMenuBtn');
  sidebar?.classList.add('is-open');
  scrim?.classList.add('is-visible');
  menuButton?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
}

function setView(view, options = {}) {
  const { history = true, scroll = true } = options;
  const nextView = VIEW_META[view] ? view : 'overview';
  state.activeView = nextView;

  $all('.view').forEach((panel) => {
    const isActive = panel.dataset.panel === nextView;
    panel.hidden = !isActive;
    panel.classList.toggle('is-active', isActive);
    if (isActive) {
      panel.style.animation = 'none';
      void panel.offsetWidth;
      panel.style.animation = '';
    }
  });

  $all('.nav-item').forEach((button) => {
    const isActive = button.dataset.view === nextView;
    button.classList.toggle('is-active', isActive);
    if (isActive) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  const title = VIEW_META[nextView].title;
  const topbarTitle = $('#topbarTitle');
  if (topbarTitle) topbarTitle.textContent = title;
  document.title = `${title} · AUSWEG`;

  if (history && window.location.hash !== `#${nextView}`) {
    window.history.pushState({ view: nextView }, '', `#${nextView}`);
  }

  closeSidebar();
  if (scroll) jumpToTop();
}

function goToViewAndScroll(view, targetId) {
  setView(view, { history: true, scroll: false });
  window.requestAnimationFrame(() => {
    const target = document.getElementById(targetId);
    if (target) {
      window.setTimeout(() => target.scrollIntoView({ behavior: shouldReduceMotion() ? 'auto' : 'smooth', block: 'start' }), 80);
    } else {
      jumpToTop();
    }
  });
}

function initNavigation() {
  $all('[data-view]').forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.view));
  });

  $all('[data-goto]').forEach((button) => {
    button.addEventListener('click', () => goToViewAndScroll(button.dataset.goto, button.dataset.target));
  });

  $all('[data-scroll-to]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.scrollTo);
      if (!target) return;
      target.scrollIntoView({ behavior: shouldReduceMotion() ? 'auto' : 'smooth', block: 'start' });
      const focusTarget = target.querySelector('h2') || target;
      if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
      focusTarget.focus({ preventScroll: true });
    });
  });

  $('#mobileMenuBtn')?.addEventListener('click', () => {
    const sidebar = $('#sidebar');
    if (sidebar?.classList.contains('is-open')) closeSidebar();
    else openSidebar();
  });

  $('#sidebarScrim')?.addEventListener('click', closeSidebar);

  window.addEventListener('popstate', () => {
    setView(getViewFromHash(), { history: false, scroll: false });
  });

  window.addEventListener('resize', debounce(() => {
    if (window.innerWidth > 1020) closeSidebar();
  }, 120));
}

/* --------------------------------------------------------------------------
   Profil / Werte-Anker
   -------------------------------------------------------------------------- */

function setProfileStatus() {
  const status = $('#profileStatus');
  if (!status) return;
  status.textContent = 'Speichert …';
  status.classList.add('is-saving');
  window.clearTimeout(profileStatusTimer);
  profileStatusTimer = window.setTimeout(() => {
    status.textContent = 'Gespeichert';
    status.classList.remove('is-saving');
  }, 420);
}

function saveProfile() {
  saveJSON(STORAGE_KEYS.profile, state.profile);
  setProfileStatus();
}

function updateProfileUI() {
  const { goal, startDate, why, vision, sentence } = state.profile;
  const day = getDayNumber(startDate);
  const whyText = why.trim() || DEFAULT_WHY;
  const visionText = vision.trim() || DEFAULT_VISION;
  const sentenceText = sentence.trim() || DEFAULT_SENTENCE;

  const heroDay = $('#heroDay');
  const heroGoal = $('#heroGoal');
  const heroWhy = $('#heroWhy');
  const heroSentence = $('#heroSentence');
  if (heroDay) heroDay.textContent = `TAG ${day}`;
  if (heroGoal) heroGoal.textContent = `Ziel · ${goal}`;
  if (heroWhy) heroWhy.textContent = quote(whyText);
  if (heroSentence) {
    heroSentence.textContent = sentence.trim()
      ? quote(sentence.trim())
      : 'Dein Satz für den Drang erscheint hier, sobald du deinen Anker setzt.';
  }

  const previewDay = $('#previewDay');
  const previewGoal = $('#previewGoal');
  const previewWhy = $('#previewWhy');
  const previewVision = $('#previewVision');
  const previewSentence = $('#previewSentence');
  if (previewDay) previewDay.textContent = `TAG ${day}`;
  if (previewGoal) previewGoal.textContent = `Ziel · ${goal}`;
  if (previewWhy) previewWhy.textContent = quote(whyText);
  if (previewVision) previewVision.textContent = visionText;
  if (previewSentence) previewSentence.textContent = quote(sentenceText);
  const appearancePreviewQuote = $('#appearancePreviewQuote');
  if (appearancePreviewQuote) appearancePreviewQuote.textContent = quote(sentenceText);

  const emergencyGoal = $('#emergencyGoal');
  const emergencyWhy = $('#emergencyWhy');
  const emergencySentence = $('#emergencySentence');
  if (emergencyGoal) emergencyGoal.textContent = `TAG ${day}`;
  if (emergencyWhy) emergencyWhy.textContent = quote(whyText);
  if (emergencySentence) {
    emergencySentence.textContent = sentence.trim()
      ? quote(sentence.trim())
      : 'Trag deinen Satz für den Drang ein. Er hilft dir, im Moment eine klare Wahl zu treffen.';
  }

  $all('#goalControl button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.goal === goal);
  });

  updateTodayFocus();
}

function initProfile() {
  const whyInput = $('#profileWhy');
  const visionInput = $('#profileVision');
  const sentenceInput = $('#profileSentence');
  const startInput = $('#profileStart');

  if (whyInput) whyInput.value = state.profile.why;
  if (visionInput) visionInput.value = state.profile.vision;
  if (sentenceInput) sentenceInput.value = state.profile.sentence;
  if (startInput) startInput.value = state.profile.startDate;

  whyInput?.addEventListener('input', () => {
    state.profile.why = whyInput.value.slice(0, 240);
    saveProfile();
    updateProfileUI();
  });

  visionInput?.addEventListener('input', () => {
    state.profile.vision = visionInput.value.slice(0, 280);
    saveProfile();
    updateProfileUI();
  });

  sentenceInput?.addEventListener('input', () => {
    state.profile.sentence = sentenceInput.value.slice(0, 120);
    saveProfile();
    updateProfileUI();
  });

  startInput?.addEventListener('input', () => {
    state.profile.startDate = startInput.value || todayISO();
    saveProfile();
    updateProfileUI();
  });

  startInput?.addEventListener('change', () => {
    if (!startInput.value) {
      startInput.value = todayISO();
      state.profile.startDate = startInput.value;
      saveJSON(STORAGE_KEYS.profile, state.profile);
      updateProfileUI();
    }
  });

  $all('#goalControl button').forEach((button) => {
    button.addEventListener('click', () => {
      state.profile.goal = button.dataset.goal;
      saveProfile();
      updateProfileUI();
    });
  });

  updateProfileUI();
}

/* --------------------------------------------------------------------------
   Wenn-Dann-Pläne
   -------------------------------------------------------------------------- */

function getPrimaryIfThen() {
  const filled = state.ifthen.filter((row) => row.when.trim() || row.then.trim());
  return filled.find((row) => row.when.trim() && row.then.trim()) || filled[0] || null;
}

function syncIfThenUI() {
  const container = $('#ifThenRows');
  if (!container) return;
  $all('input[data-field]', container).forEach((input) => {
    const row = state.ifthen[Number(input.dataset.index)];
    if (row && ['when', 'then'].includes(input.dataset.field)) {
      input.value = row[input.dataset.field] || '';
    }
  });
}

function addIfThenRule(when, then) {
  const whenText = String(when || '').trim().slice(0, 220);
  const thenText = String(then || '').trim().slice(0, 220);
  if (!whenText || !thenText) return { ok: false, reason: 'incomplete' };
  const index = state.ifthen.findIndex((row) => !row.when.trim() || !row.then.trim());
  if (index === -1) return { ok: false, reason: 'full' };
  state.ifthen[index] = { when: whenText, then: thenText };
  saveJSON(STORAGE_KEYS.ifthen, state.ifthen);
  syncIfThenUI();
  updateEmergencyPlanUI();
  updateTodayFocus();
  return { ok: true, index };
}

function initIfThen() {
  const container = $('#ifThenRows');
  if (!container) return;

  const placeholders = [
    {
      when: 'z. B. ich abends allein im Bett liege und das Handy in der Hand habe',
      then: 'z. B. lege ich das Handy auf den Flur und lese zehn Seiten',
    },
    {
      when: 'z. B. ich nach der Arbeit gestresst bin',
      then: 'z. B. gehe ich erst 15 Minuten spazieren',
    },
    {
      when: 'z. B. ich ein triggerndes Bild sehe',
      then: 'z. B. schließe ich die App und rufe jemanden an',
    },
  ];

  container.innerHTML = state.ifthen
    .map(
      (_, index) => `
        <div class="ifthen-row" data-row="${index}">
          <span class="ifthen-num">0${index + 1}</span>
          <label class="ifthen-side">
            <span>WENN</span>
            <input type="text" data-field="when" data-index="${index}" maxlength="220" autocomplete="off" aria-label="Wenn-Auslöser ${index + 1}" placeholder="${placeholders[index].when}">
          </label>
          <span class="ifthen-arrow" aria-hidden="true">→</span>
          <label class="ifthen-side">
            <span>DANN</span>
            <input type="text" data-field="then" data-index="${index}" maxlength="220" autocomplete="off" aria-label="Dann-Handlung ${index + 1}" placeholder="${placeholders[index].then}">
          </label>
        </div>`,
    )
    .join('');

  syncIfThenUI();

  container.addEventListener('input', (event) => {
    const input = event.target.closest('input[data-field]');
    if (!input) return;
    const index = Number(input.dataset.index);
    const field = input.dataset.field;
    if (!state.ifthen[index] || !['when', 'then'].includes(field)) return;
    state.ifthen[index][field] = input.value.slice(0, 220);
    saveJSON(STORAGE_KEYS.ifthen, state.ifthen);
    updateEmergencyPlanUI();
    updateTodayFocus();
  });

  $('#fillExamples')?.addEventListener('click', () => {
    const hasContent = state.ifthen.some((row) => row.when.trim() || row.then.trim());
    if (hasContent && !window.confirm('Beispiele einsetzen und deine aktuellen Wenn-Dann-Pläne überschreiben?')) return;
    state.ifthen = IFTHEN_EXAMPLES.map((row) => ({ ...row }));
    saveJSON(STORAGE_KEYS.ifthen, state.ifthen);
    syncIfThenUI();
    updateEmergencyPlanUI();
    updateTodayFocus();
    showToast('Beispiele eingesetzt. Passe sie an dein Leben an.');
  });
}

/* --------------------------------------------------------------------------
   Persönlicher Notfallplan & Heute-Fokus
   -------------------------------------------------------------------------- */

function updateEmergencyPlanUI() {
  const plan = $('#emergencyIfThen');
  if (plan) {
    plan.innerHTML = '';
    const primary = getPrimaryIfThen();
    if (primary) {
      [
        ['WENN', primary.when.trim() || 'Noch nicht ausgefüllt'],
        ['DANN', primary.then.trim() || 'Noch nicht ausgefüllt'],
      ].forEach(([label, text]) => {
        const row = document.createElement('div');
        row.className = 'emergency-ifthen-row';
        const tag = document.createElement('span');
        tag.textContent = label;
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        row.append(tag, paragraph);
        plan.appendChild(row);
      });
    } else {
      const empty = document.createElement('p');
      empty.className = 'emergency-ifthen-empty';
      empty.textContent = 'Noch kein Wenn-Dann-Plan gespeichert. Dein erster Plan ist dein wichtigster Schutz im Drang.';
      plan.appendChild(empty);
    }
  }

  const list = $('#emergencyExitsList');
  if (list) {
    list.innerHTML = '';
    state.emergency.exits.forEach((exit, index) => {
      const item = document.createElement('li');
      const num = document.createElement('span');
      num.textContent = String(index + 1).padStart(2, '0');
      const text = document.createElement('p');
      text.textContent = exit.trim() || 'Noch offen – tippe auf „Bearbeiten“.';
      if (!exit.trim()) text.classList.add('is-empty');
      item.append(num, text);
      list.appendChild(item);
    });
  }

  const form = $('#emergencyExitsForm');
  if (form) {
    $all('input[data-exit-index]', form).forEach((input) => {
      if (document.activeElement === input) return;
      const index = Number(input.dataset.exitIndex);
      input.value = state.emergency.exits[index] || '';
    });
  }

  updateFirstStartUI();
}

function initEmergency() {
  const toggle = $('#toggleEmergencyExits');
  const form = $('#emergencyExitsForm');
  updateEmergencyPlanUI();

  toggle?.addEventListener('click', () => {
    if (!form) return;
    const willOpen = form.hidden;
    form.hidden = !willOpen;
    toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    toggle.textContent = willOpen ? 'Fertig' : 'Bearbeiten';
    if (willOpen) form.querySelector('input')?.focus();
  });

  form?.addEventListener('input', (event) => {
    const input = event.target.closest('input[data-exit-index]');
    if (!input) return;
    const index = Number(input.dataset.exitIndex);
    if (index < 0 || index > 2) return;
    state.emergency.exits[index] = input.value.slice(0, 140);
    saveJSON(STORAGE_KEYS.emergency, state.emergency);
    updateEmergencyPlanUI();
  });
}

function getNextTaskButton() {
  return $all('#md-plan .task-check').find((button) => button.getAttribute('aria-pressed') !== 'true') || null;
}

function getGoalLength(goal) {
  if (goal === '7 Tage') return 7;
  if (goal === '30 Tage') return 30;
  return 0;
}

function getMilestoneDays(goal) {
  if (goal === '7 Tage') return [7];
  if (goal === '30 Tage') return [7, 30];
  return [7, 30, 90];
}

function getActiveMilestone() {
  const day = getDayNumber(state.profile.startDate);
  let reached = 0;
  getMilestoneDays(state.profile.goal).forEach((milestone) => {
    if (day >= milestone) reached = Math.max(reached, milestone);
  });
  if (!reached) return null;
  const key = `${state.profile.startDate}|${state.profile.goal}|${reached}`;
  if (state.milestone.acknowledgedKey === key) return null;
  return { milestone: reached, key, day };
}

function updateMilestoneUI() {
  const box = $('#todayMilestone');
  if (!box) return;
  const active = getActiveMilestone();
  if (!active) {
    box.hidden = true;
    return;
  }
  const goalLength = getGoalLength(state.profile.goal);
  const isGoalEnd = goalLength > 0 && active.milestone >= goalLength;
  const title = $('#milestoneTitle');
  const text = $('#milestoneText');
  if (title) title.textContent = isGoalEnd ? `${goalLength} Tage geschafft.` : `Tag ${active.milestone} erreicht.`;
  if (text) {
    text.textContent = isGoalEnd
      ? `Du hast dein Ziel „${state.profile.goal}“ erreicht. Zeit für einen ruhigen Blick: Was hat getragen? Wie willst du weitermachen? Du kannst dein Ziel fortsetzen, anpassen oder dir Unterstützung holen.`
      : `Du bist seit ${active.milestone} Tagen mit deinem Plan unterwegs. Ein guter Moment für einen ruhigen Blick: Was hat getragen? Was brauchst du jetzt? Du kannst weitermachen, dein Ziel anpassen oder dir Unterstützung holen.`;
  }
  box.hidden = false;
}

function initMilestone() {
  updateMilestoneUI();

  $('#milestoneContinue')?.addEventListener('click', () => {
    state.profile.startDate = todayISO();
    saveJSON(STORAGE_KEYS.profile, state.profile);
    state.milestone.acknowledgedKey = '';
    saveJSON(STORAGE_KEYS.milestone, state.milestone);
    const startInput = $('#profileStart');
    if (startInput) startInput.value = state.profile.startDate;
    updateProfileUI();
    showToast('Neues Startdatum: heute. Du beginnst Tag 1.');
  });

  $('#milestoneAdjust')?.addEventListener('click', () => goToViewAndScroll('tools', 'anchorTool'));
  $('#milestoneHelp')?.addEventListener('click', () => setView('sources'));
  $('#milestoneLater')?.addEventListener('click', () => {
    const active = getActiveMilestone();
    if (!active) return;
    state.milestone.acknowledgedKey = active.key;
    saveJSON(STORAGE_KEYS.milestone, state.milestone);
    updateMilestoneUI();
  });
}

function updateFirstStartUI() {
  const panel = $('#firstStart');
  if (!panel) return;
  const states = {
    anchor: Boolean(state.profile.why.trim()),
    ifthen: state.ifthen.some((row) => row.when.trim() && row.then.trim()),
    exits: state.emergency.exits.every((exit) => exit.trim()),
  };
  $all('[data-first-step]', panel).forEach((item) => {
    const done = Boolean(states[item.dataset.firstStep]);
    item.classList.toggle('is-done', done);
    const status = $('.first-start-state', item);
    if (status) status.textContent = done ? 'Erledigt' : 'Offen';
    const button = $('.first-start-btn', item);
    if (button) button.hidden = done;
  });
  panel.hidden = Object.values(states).every(Boolean);
}

function updateTodayFocus() {
  const date = $('#todayDate');
  if (date) {
    const dateText = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long' });
    const day = getDayNumber(state.profile.startDate);
    const goalLength = getGoalLength(state.profile.goal);
    const dayLabel = goalLength > 0 && day <= goalLength ? `TAG ${day} VON ${goalLength}` : `TAG ${day}`;
    date.textContent = `${dayLabel} · ${dateText}`;
  }

  const taskText = $('#todayTaskText');
  const taskMeta = $('#todayTaskMeta');
  const taskBtn = $('#todayTaskBtn');
  const tasks = $all('#md-plan .task-check');
  const done = tasks.filter((button) => button.getAttribute('aria-pressed') === 'true').length;
  const next = getNextTaskButton();

  if (taskText && taskMeta && taskBtn) {
    taskBtn.hidden = false;
    if (tasks.length === 0) {
      taskText.textContent = state.plan ? 'Im Plan sind noch keine Aufgaben angelegt.' : 'Deine nächste Aufgabe erscheint gleich.';
      taskMeta.textContent = '';
      taskBtn.hidden = true;
    } else if (!next) {
      taskText.textContent = 'Alles abgehakt. Jetzt zählt die Wiederholung.';
      taskMeta.textContent = `${done} von ${tasks.length} Aufgaben erledigt.`;
      taskBtn.textContent = 'Plan ansehen';
    } else {
      const item = next.closest('li');
      taskText.textContent = item ? item.textContent.replace(/\s+/g, ' ').trim() : 'Nächste Aufgabe';
      const phaseHeading = next.closest('.phase-block')?.querySelector(':scope > h3');
      const phaseText = phaseHeading ? phaseHeading.textContent.replace(/\s+/g, ' ').trim() : '';
      taskMeta.textContent = `${done} von ${tasks.length} erledigt${phaseText ? ` · ${phaseText}` : ''}`;
      taskBtn.textContent = 'Zur Aufgabe';
    }
  }

  const checkText = $('#todayCheckText');
  const checkMeta = $('#todayCheckMeta');
  const checkBtn = $('#todayCheckBtn');
  if (checkText && checkMeta && checkBtn) {
    const entry = state.daily.find((item) => item.date === todayISO());
    if (entry) {
      const labels = TRIGGER_TAGS.filter((tag) => entry.triggers.includes(tag.id)).map((tag) => tag.label);
      checkText.textContent = 'Tages-Check gespeichert.';
      checkMeta.textContent = `Drang ${entry.urge}/10 · Schlaf ${entry.sleep}/5${labels.length ? ` · ${labels.join(', ')}` : ''}`;
      checkBtn.textContent = 'Check-in ansehen';
    } else {
      checkText.textContent = 'Heute noch kein Check-in.';
      checkMeta.textContent = 'Kurz festhalten, wie der Tag war. Lücken sind okay.';
      checkBtn.textContent = 'Check-in öffnen';
    }
  }

  const ifThenText = $('#todayIfThenText');
  const ifThenMeta = $('#todayIfThenMeta');
  const ifThenBtn = $('#todayIfThenBtn');
  if (ifThenText && ifThenMeta && ifThenBtn) {
    const primary = getPrimaryIfThen();
    if (primary) {
      const when = primary.when.trim();
      const then = primary.then.trim();
      ifThenText.textContent = `WENN ${when || '…'} → DANN ${then || '…'}`;
      ifThenMeta.textContent = when && then
        ? 'Wird oben in der Sofort-Hilfe angezeigt.'
        : 'Ergänze den fehlenden Teil in Werkzeug 02.';
      ifThenBtn.textContent = 'Plan anpassen';
    } else {
      ifThenText.textContent = 'Noch kein Wenn-Dann-Plan gespeichert.';
      ifThenMeta.textContent = 'Verbinde einen Auslöser mit einer konkreten Handlung.';
      ifThenBtn.textContent = 'Plan anpassen';
    }
  }

  updateTodayWin();
  updateMilestoneUI();
  updateFirstStartUI();
}

function initTodayFocus() {
  updateTodayFocus();

  $('#todayTaskBtn')?.addEventListener('click', () => {
    setView('plan', { history: true, scroll: false });
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const target = getNextTaskButton();
        const item = target?.closest('li');
        if (item) {
          item.scrollIntoView({ behavior: shouldReduceMotion() ? 'auto' : 'smooth', block: 'center' });
          target.focus({ preventScroll: true });
        } else {
          jumpToTop();
        }
      }, 60);
    });
  });

  $('#todayCheckBtn')?.addEventListener('click', () => goToViewAndScroll('tools', 'dailyTool'));
  $('#todayIfThenBtn')?.addEventListener('click', () => goToViewAndScroll('tools', 'ifThenTool'));
}

/* --------------------------------------------------------------------------
   Tages-Check-in
   -------------------------------------------------------------------------- */

function localDateISO(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function formatDecimal(value) {
  return Number(value).toFixed(1).replace('.', ',');
}

function formatDailyDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  const short = date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  if (dateString === todayISO()) return `Heute · ${short}`;
  const yesterday = new Date();
  yesterday.setHours(0, 0, 0, 0);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateString === localDateISO(yesterday)) return `Gestern · ${short}`;
  if (date.getFullYear() === new Date().getFullYear()) {
    return date.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
  }
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getRecentDailyEntries(days = 7) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const cutoff = localDateISO(start);
  const today = todayISO();
  return state.daily
    .filter((entry) => entry.date >= cutoff && entry.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
}

function collectDailyNotes(entries, field, limit = 2, maxLength = 110) {
  const seen = new Set();
  const notes = [];
  entries.forEach((entry) => {
    let text = String(entry[field] || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    if (text.length > maxLength) text = `${text.slice(0, maxLength - 1).trimEnd()}…`;
    const key = text.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    notes.push(text);
  });
  return notes.slice(0, limit);
}

function buildDailySummary(days = 7) {
  const entries = getRecentDailyEntries(days);
  if (entries.length === 0) return null;
  const count = entries.length;
  const avgUrge = entries.reduce((sum, entry) => sum + entry.urge, 0) / count;
  const avgSleep = entries.reduce((sum, entry) => sum + entry.sleep, 0) / count;
  const triggerCounts = TRIGGER_TAGS
    .map((tag) => ({
      ...tag,
      count: entries.filter((entry) => entry.triggers.includes(tag.id)).length,
    }))
    .filter((tag) => tag.count > 0)
    .sort((a, b) => b.count - a.count);

  return {
    entries,
    count,
    avgUrge,
    avgSleep,
    triggerCounts,
    difficult: collectDailyNotes(entries, 'difficult'),
    helped: collectDailyNotes(entries, 'helped'),
  };
}

function buildWeeklyInsightTexts(summary) {
  const countLabel = `${summary.count} ${summary.count === 1 ? 'Tages-Check' : 'Tages-Checks'} in den letzten 7 Tagen`;
  const averages = `Drang Ø ${formatDecimal(summary.avgUrge)}/10, Schlaf Ø ${formatDecimal(summary.avgSleep)}/5`;

  const cleanNotes = (notes) => notes
    .map((note) => note.replace(/[.!?]+$/, '').trim())
    .filter(Boolean)
    .join('; ');
  const helpedText = cleanNotes(summary.helped);
  const difficultText = cleanNotes(summary.difficult);
  const triggerText = summary.triggerCounts.slice(0, 2).map((tag) => `${tag.label} (${tag.count}×)`).join(', ');

  let good = `Aus ${countLabel}: ${averages}.`;
  if (helpedText) good += ` Geholfen hat: ${helpedText}.`;

  let hard = `Aus ${countLabel}: ${averages}.`;
  if (triggerText) hard += ` Häufige Auslöser: ${triggerText}.`;
  if (difficultText) hard += ` Schwierig war: ${difficultText}.`;

  let change = 'Für den nächsten starken Drang einen Wenn-Dann-Plan bereithalten.';
  if (helpedText) change = `Mehr davon einplanen: ${helpedText}.`;
  else if (summary.triggerCounts[0]) change = `Für „${summary.triggerCounts[0].label}“ eine konkrete Wenn-Dann-Regel bereithalten.`;
  else if (summary.avgSleep < 2.6) change = 'Früher ins Bett und das Handy aus dem Schlafzimmer.';

  return { good, hard, change };
}

function getSelectedTriggerIds() {
  return $all('#dailyTriggers input:checked').map((input) => input.value);
}

function setSelectedTriggerIds(ids) {
  const selected = new Set(normalizeTriggers(ids));
  $all('#dailyTriggers input').forEach((input) => {
    input.checked = selected.has(input.value);
  });
}

function updateDailySliderUI(input) {
  if (!input) return;
  const isSleep = input.id === 'dailySleep';
  const min = isSleep ? 1 : 0;
  const max = isSleep ? 5 : 10;
  const output = document.getElementById(isSleep ? 'dailySleepValue' : 'dailyUrgeValue');
  if (output) output.textContent = `${input.value} / ${max}`;
  const pct = ((Number(input.value) - min) / (max - min)) * 100;
  input.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
}

function loadDailyDraft() {
  const draft = loadJSON(STORAGE_KEYS.dailyDraft, null);
  if (!draft || typeof draft !== 'object' || draft.date !== todayISO()) return null;
  const sleepRaw = Math.round(Number(draft.sleep));
  return {
    date: draft.date,
    urge: Math.min(10, Math.max(0, Math.round(Number(draft.urge) || 0))),
    sleep: Math.min(5, Math.max(1, Number.isFinite(sleepRaw) ? sleepRaw : 3)),
    triggers: normalizeTriggers(draft.triggers),
    difficult: String(draft.difficult || '').slice(0, 280),
    helped: String(draft.helped || '').slice(0, 280),
  };
}

function saveDailyDraftFromForm() {
  const urgeRaw = Math.round(Number($('#dailyUrge')?.value));
  const sleepRaw = Math.round(Number($('#dailySleep')?.value));
  const draft = {
    date: todayISO(),
    urge: Math.max(0, Math.min(10, Number.isFinite(urgeRaw) ? urgeRaw : 0)),
    sleep: Math.max(1, Math.min(5, Number.isFinite(sleepRaw) ? sleepRaw : 3)),
    triggers: getSelectedTriggerIds(),
    difficult: ($('#dailyDifficult')?.value || '').slice(0, 280),
    helped: ($('#dailyHelped')?.value || '').slice(0, 280),
  };
  saveJSON(STORAGE_KEYS.dailyDraft, draft);
  const note = $('#dailySaveNote');
  if (note) note.textContent = 'Entwurf lokal gespeichert. Mit dem Button kommt der Eintrag in den Verlauf.';
}

function prefillDailyForm() {
  const urge = $('#dailyUrge');
  const sleep = $('#dailySleep');
  const difficult = $('#dailyDifficult');
  const helped = $('#dailyHelped');
  if (!urge || !sleep || !difficult || !helped) return;

  const entry = state.daily.find((item) => item.date === todayISO());
  const draft = loadDailyDraft();
  const source = draft || entry;
  if (source) {
    urge.value = String(source.urge);
    sleep.value = String(source.sleep);
    difficult.value = source.difficult;
    helped.value = source.helped;
    setSelectedTriggerIds(source.triggers || []);
  } else {
    urge.value = '0';
    sleep.value = '3';
    difficult.value = '';
    helped.value = '';
    setSelectedTriggerIds([]);
  }
  updateDailySliderUI(urge);
  updateDailySliderUI(sleep);

  const button = $('#dailySaveBtn');
  if (button) button.textContent = entry ? 'Tages-Check aktualisieren' : 'Tages-Check speichern';
  const note = $('#dailySaveNote');
  if (note) {
    if (draft) {
      note.textContent = 'Entwurf lokal gespeichert. Mit dem Button kommt der Eintrag in den Verlauf.';
    } else if (entry) {
      note.textContent = 'Für heute gespeichert. Du kannst den Eintrag jederzeit ändern.';
    } else {
      note.textContent = 'Wird nur lokal gespeichert. Kein Streak.';
    }
  }
}

function makeDailyPill(className, label, value, max) {
  const pill = document.createElement('span');
  pill.className = `daily-pill ${className}`;
  const strong = document.createElement('strong');
  strong.textContent = String(value);
  pill.append(`${label} `, strong, `/${max}`);
  return pill;
}

function renderDailyHistory() {
  const container = $('#dailyHistory');
  if (!container) return;
  const count = $('#dailyHistoryCount');
  if (count) {
    count.textContent = `${state.daily.length} ${state.daily.length === 1 ? 'Eintrag' : 'Einträge'}`;
  }
  container.innerHTML = '';

  if (state.daily.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Noch kein Eintrag. Dein erster Check-in erscheint hier. Du musst nichts nachholen – Lücken sind okay.';
    container.appendChild(empty);
    return;
  }

  const today = todayISO();
  state.daily.slice(0, 14).forEach((entry) => {
    const item = document.createElement('article');
    item.className = `daily-entry${entry.date === today ? ' is-today' : ''}`;

    const head = document.createElement('div');
    head.className = 'daily-entry-head';
    const date = document.createElement('span');
    date.className = 'daily-entry-date';
    date.textContent = formatDailyDate(entry.date);
    const values = document.createElement('div');
    values.className = 'daily-entry-values';
    values.append(
      makeDailyPill('daily-pill--urge', 'Drang', entry.urge, 10),
      makeDailyPill('daily-pill--sleep', 'Schlaf', entry.sleep, 5),
    );
    head.append(date, values);
    item.appendChild(head);

    const bars = document.createElement('div');
    bars.className = 'daily-bars';
    bars.setAttribute('aria-hidden', 'true');
    [
      ['Drang', entry.urge * 10, 'daily-bar-fill--urge'],
      ['Schlaf', (entry.sleep / 5) * 100, 'daily-bar-fill--sleep'],
    ].forEach(([label, pct, fillClass]) => {
      const row = document.createElement('div');
      row.className = 'daily-bar-row';
      const rowLabel = document.createElement('span');
      rowLabel.textContent = label;
      const track = document.createElement('div');
      track.className = 'daily-bar-track';
      const fill = document.createElement('span');
      fill.className = `daily-bar-fill ${fillClass}`;
      fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
      track.appendChild(fill);
      row.append(rowLabel, track);
      bars.appendChild(row);
    });
    item.appendChild(bars);

    const notes = [
      ['Schwer', entry.difficult],
      ['Geholfen', entry.helped],
    ].filter(([, value]) => value.trim());
    if (notes.length > 0) {
      const notesWrap = document.createElement('div');
      notesWrap.className = 'daily-entry-notes';
      notes.forEach(([label, value]) => {
        const paragraph = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        paragraph.append(strong, value.trim());
        notesWrap.appendChild(paragraph);
      });
      item.appendChild(notesWrap);
    }

    if (entry.triggers.length > 0) {
      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'daily-entry-tags';
      TRIGGER_TAGS.filter((tag) => entry.triggers.includes(tag.id)).forEach((tag) => {
        const chip = document.createElement('span');
        chip.className = 'daily-tag';
        chip.textContent = tag.label;
        tagsWrap.appendChild(chip);
      });
      item.appendChild(tagsWrap);
    }

    container.appendChild(item);
  });
}

function renderDailyInsights() {
  const container = $('#dailyInsights');
  if (!container) return;
  container.innerHTML = '';

  const summary = buildDailySummary();
  const kicker = document.createElement('span');
  kicker.className = 'daily-insights-kicker';
  kicker.textContent = 'AUS DEINEM VERLAUF';
  const title = document.createElement('p');
  title.className = 'daily-insights-title';
  title.textContent = 'Die letzten 7 Tage';
  container.append(kicker, title);

  if (!summary || summary.count < 3) {
    const paragraph = document.createElement('p');
    paragraph.className = 'daily-insights-text';
    const count = summary ? summary.count : 0;
    paragraph.textContent = count > 0
      ? `${count} ${count === 1 ? 'Tages-Check' : 'Tages-Checks'} in den letzten 7 Tagen. Ab 3 Einträgen erscheint hier eine kurze Auswertung.`
      : 'Noch keine Tages-Checks in den letzten 7 Tagen. Ab 3 Einträgen erscheint hier eine kurze Auswertung.';
    container.appendChild(paragraph);
    return;
  }

  const chips = document.createElement('div');
  chips.className = 'insight-chips';
  const countChip = document.createElement('span');
  countChip.className = 'insight-chip';
  countChip.textContent = `${summary.count} ${summary.count === 1 ? 'Eintrag' : 'Einträge'}`;
  chips.appendChild(countChip);
  [
    ['Drang Ø', `${formatDecimal(summary.avgUrge)}/10`],
    ['Schlaf Ø', `${formatDecimal(summary.avgSleep)}/5`],
  ].forEach(([label, value]) => {
    const chip = document.createElement('span');
    chip.className = 'insight-chip';
    const strong = document.createElement('strong');
    strong.textContent = `${label} ${value}`;
    chip.appendChild(strong);
    chips.appendChild(chip);
  });
  container.appendChild(chips);

  const triggers = document.createElement('p');
  triggers.className = 'daily-insights-text';
  if (summary.triggerCounts.length) {
    const strong = document.createElement('strong');
    strong.textContent = 'Häufigste Auslöser: ';
    triggers.append(strong, summary.triggerCounts.slice(0, 3).map((tag) => `${tag.label} (${tag.count}×)`).join(' · '));
  } else {
    triggers.textContent = 'Keine Auslöser-Tags gesetzt. Du kannst sie im Tages-Check auswählen.';
  }
  container.appendChild(triggers);

  const hint = document.createElement('p');
  hint.className = 'daily-insights-hint';
  hint.textContent = 'Nur eine Beobachtung aus deinen Einträgen – keine Diagnose.';
  container.appendChild(hint);
}

function renderDailyTrend() {
  const container = $('#dailyTrend');
  if (!container) return;
  container.innerHTML = '';
  const summary = buildDailySummary(30);

  if (!summary || summary.count < 3) {
    const paragraph = document.createElement('p');
    paragraph.className = 'daily-trend-empty';
    const count = summary ? summary.count : 0;
    paragraph.textContent = count > 0
      ? `${count} ${count === 1 ? 'Tages-Check' : 'Tages-Checks'} in den letzten 30 Tagen. Ab 3 Einträgen erscheint hier eine Übersicht.`
      : 'Noch keine Tages-Checks in den letzten 30 Tagen. Ab 3 Einträgen erscheint hier eine Übersicht.';
    container.appendChild(paragraph);
    return;
  }

  const chips = document.createElement('div');
  chips.className = 'insight-chips';
  const countChip = document.createElement('span');
  countChip.className = 'insight-chip';
  countChip.textContent = `${summary.count} ${summary.count === 1 ? 'Eintrag' : 'Einträge'}`;
  chips.appendChild(countChip);
  [
    ['Drang Ø', `${formatDecimal(summary.avgUrge)}/10`],
    ['Schlaf Ø', `${formatDecimal(summary.avgSleep)}/5`],
  ].forEach(([label, value]) => {
    const chip = document.createElement('span');
    chip.className = 'insight-chip';
    const strong = document.createElement('strong');
    strong.textContent = `${label} ${value}`;
    chip.appendChild(strong);
    chips.appendChild(chip);
  });
  container.appendChild(chips);

  const triggers = document.createElement('p');
  triggers.className = 'daily-trend-text';
  if (summary.triggerCounts.length) {
    const strong = document.createElement('strong');
    strong.textContent = 'Häufigste Auslöser: ';
    triggers.append(strong, summary.triggerCounts.slice(0, 5).map((tag) => `${tag.label} (${tag.count}×)`).join(' · '));
  } else {
    triggers.textContent = 'Keine Auslöser-Tags gesetzt.';
  }
  container.appendChild(triggers);

  const byDate = new Map(summary.entries.map((entry) => [entry.date, entry]));
  const chart = document.createElement('div');
  chart.className = 'trend-chart';
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', `Balken zeigen die Drangstärke der letzten 30 Tage. ${summary.count} ${summary.count === 1 ? 'Eintrag' : 'Einträge'}.`);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 29);
  for (let index = 0; index < 30; index += 1) {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    const iso = localDateISO(day);
    const entry = byDate.get(iso);
    const column = document.createElement('span');
    column.className = `trend-day${entry ? '' : ' is-empty'}`;
    column.setAttribute('aria-hidden', 'true');
    if (entry) column.title = `${day.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}: Drang ${entry.urge}/10, Schlaf ${entry.sleep}/5`;
    const bar = document.createElement('span');
    bar.className = 'trend-bar';
    bar.style.height = entry ? `${Math.max(6, Math.min(100, entry.urge * 10))}%` : '2%';
    column.appendChild(bar);
    chart.appendChild(column);
  }
  container.appendChild(chart);

  const scale = document.createElement('div');
  scale.className = 'trend-scale';
  const left = document.createElement('span');
  left.textContent = 'vor 30 Tagen';
  const right = document.createElement('span');
  right.textContent = 'heute';
  scale.append(left, right);
  container.appendChild(scale);

  const hint = document.createElement('p');
  hint.className = 'daily-trend-hint';
  hint.textContent = 'Balkenhöhe = Drangstärke (0–10). Leere Tage bleiben leer – Lücken sind okay. Keine Diagnose.';
  container.appendChild(hint);
}

function getRecentUrges(days = 30) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const cutoff = localDateISO(start);
  const today = todayISO();
  return state.urges.filter((entry) => {
    const date = String(entry.time || '').slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= cutoff && date <= today;
  });
}

function splitHelpNotes(text) {
  return String(text || '')
    .split(/[,;.\n•·|/+]+|\s+und\s+|\s+&\s+/i)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .map((part) => part.replace(/^[-–—]\s*/, ''))
    .filter((part) => part.length >= 3 && part.length <= 60);
}

function capitalizePhrase(text) {
  const clean = String(text || '').trim();
  return clean ? `${clean.charAt(0).toUpperCase()}${clean.slice(1)}` : clean;
}

function buildHelpAnalysis() {
  const daily = getRecentDailyEntries(30);
  const urges = getRecentUrges(30);
  const total = daily.length + urges.length;
  if (total === 0) return null;

  const dailyAvg = daily.length ? daily.reduce((sum, entry) => sum + entry.urge, 0) / daily.length : 0;
  const allStrengths = [...daily.map((entry) => entry.urge), ...urges.map((entry) => entry.strength)];
  const combinedAvg = allStrengths.reduce((sum, value) => sum + value, 0) / Math.max(1, allStrengths.length);

  const triggers = TRIGGER_TAGS
    .map((tag) => {
      const matched = daily.filter((entry) => entry.triggers.includes(tag.id));
      const avg = matched.length ? matched.reduce((sum, entry) => sum + entry.urge, 0) / matched.length : 0;
      return { label: tag.label, count: matched.length, avg };
    })
    .filter((tag) => tag.count > 0)
    .sort((a, b) => b.avg - a.avg || b.count - a.count)
    .slice(0, 4);

  const helpedMap = new Map();
  const addHelped = (text, strength) => {
    const seen = new Set();
    splitHelpNotes(text).forEach((part) => {
      const key = part.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const record = helpedMap.get(key) || { phrase: capitalizePhrase(part), count: 0, sum: 0 };
      record.count += 1;
      record.sum += strength;
      helpedMap.set(key, record);
    });
  };
  daily.forEach((entry) => addHelped(entry.helped, entry.urge));
  urges.forEach((entry) => addHelped(entry.helped, entry.strength));
  const helped = Array.from(helpedMap.values())
    .map((record) => ({ label: record.phrase, count: record.count, avg: record.sum / record.count }))
    .sort((a, b) => b.count - a.count || a.avg - b.avg)
    .slice(0, 4);

  const weekdayMap = new Map();
  daily.forEach((entry) => {
    const date = new Date(`${entry.date}T00:00:00`);
    if (Number.isNaN(date.getTime())) return;
    const label = WEEKDAYS_DE[date.getDay()];
    const record = weekdayMap.get(label) || { label, count: 0, sum: 0 };
    record.count += 1;
    record.sum += entry.urge;
    weekdayMap.set(label, record);
  });
  const weekdays = Array.from(weekdayMap.values())
    .filter((record) => record.count >= 2)
    .map((record) => ({ label: record.label, count: record.count, avg: record.sum / record.count }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 2);

  const buckets = [
    { label: 'Nacht (22–5 Uhr)', test: (hour) => hour >= 22 || hour < 5 },
    { label: 'Morgen (5–11 Uhr)', test: (hour) => hour >= 5 && hour < 11 },
    { label: 'Tag (11–17 Uhr)', test: (hour) => hour >= 11 && hour < 17 },
    { label: 'Abend (17–22 Uhr)', test: (hour) => hour >= 17 && hour < 22 },
  ];
  const urgesWithTime = urges.filter((entry) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(entry.time));
  const timeBuckets = buckets
    .map((bucket) => {
      const matched = urgesWithTime.filter((entry) => bucket.test(Number(entry.time.slice(11, 13))));
      const avg = matched.length ? matched.reduce((sum, entry) => sum + entry.strength, 0) / matched.length : 0;
      return { label: bucket.label, count: matched.length, avg };
    })
    .filter((bucket) => bucket.count >= 2)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 2);

  return {
    dailyCount: daily.length,
    urgeCount: urges.length,
    total,
    dailyAvg,
    combinedAvg,
    triggers,
    helped,
    weekdays,
    timeBuckets,
  };
}

function createHelpAnalysisBlock(title, subtitle, rows, emptyText) {
  const block = document.createElement('section');
  block.className = 'help-analysis-block';
  const heading = document.createElement('h3');
  heading.textContent = title;
  const sub = document.createElement('p');
  sub.className = 'help-analysis-sub';
  sub.textContent = subtitle;
  block.append(heading, sub);
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'help-analysis-empty-row';
    empty.textContent = emptyText;
    block.appendChild(empty);
    return block;
  }
  const list = document.createElement('div');
  list.className = 'help-analysis-list';
  rows.forEach((row) => {
    const item = document.createElement('div');
    item.className = 'help-analysis-row';
    const label = document.createElement('span');
    label.className = 'help-analysis-label';
    label.textContent = row.label;
    const meta = document.createElement('span');
    meta.className = 'help-analysis-meta';
    meta.textContent = row.meta;
    item.append(label, meta);
    if (row.tag) {
      const tag = document.createElement('span');
      tag.className = `help-analysis-tag${row.tone === 'low' ? ' is-low' : ''}`;
      tag.textContent = row.tag;
      item.appendChild(tag);
    }
    list.appendChild(item);
  });
  block.appendChild(list);
  return block;
}

function renderHelpAnalysis() {
  const container = $('#helpAnalysisBody');
  if (!container) return;
  container.innerHTML = '';
  const analysis = buildHelpAnalysis();

  if (!analysis || analysis.total < 3) {
    const paragraph = document.createElement('p');
    paragraph.className = 'help-analysis-empty';
    const count = analysis ? analysis.total : 0;
    paragraph.textContent = count > 0
      ? `Bisher ${count} ${count === 1 ? 'Eintrag' : 'Einträge'} in den letzten 30 Tagen. Ab 3 Einträgen erscheint hier eine Auswertung.`
      : 'Noch keine Einträge in den letzten 30 Tagen. Ab 3 Tages-Checks oder Drang-Einträgen erscheint hier eine Auswertung.';
    container.appendChild(paragraph);
    return;
  }

  const chips = document.createElement('div');
  chips.className = 'insight-chips';
  [
    ['Tages-Checks', String(analysis.dailyCount)],
    ['Drang-Einträge', String(analysis.urgeCount)],
    ['Drang Ø', `${formatDecimal(analysis.combinedAvg)}/10`],
  ].forEach(([label, value]) => {
    const chip = document.createElement('span');
    chip.className = 'insight-chip';
    const strong = document.createElement('strong');
    strong.textContent = `${label} ${value}`;
    chip.appendChild(strong);
    chips.appendChild(chip);
  });
  container.appendChild(chips);

  const grid = document.createElement('div');
  grid.className = 'help-analysis-grid';

  const triggerRows = analysis.triggers.map((tag) => ({
    label: capitalizePhrase(tag.label),
    meta: `${tag.count}× · Ø Drang ${formatDecimal(tag.avg)}/10`,
    tag: tag.count >= 2 && tag.avg >= analysis.dailyAvg + 0.5 ? 'über deinem Schnitt' : '',
    tone: 'high',
  }));
  grid.appendChild(createHelpAnalysisBlock(
    'Auslöser',
    `Durchschnitt Drang ${formatDecimal(analysis.dailyAvg)}/10 an Tagen mit Tag.`,
    triggerRows,
    'Noch keine Auslöser-Tags in den letzten 30 Tagen.',
  ));

  const helpedRows = analysis.helped.map((item) => ({
    label: item.label,
    meta: `${item.count}× · Ø Drang ${formatDecimal(item.avg)}/10`,
    tag: item.count >= 2 && item.avg <= analysis.combinedAvg - 0.5 ? 'unter deinem Schnitt' : '',
    tone: 'low',
  }));
  grid.appendChild(createHelpAnalysisBlock(
    'Was geholfen hat',
    `Durchschnitt Drang ${formatDecimal(analysis.combinedAvg)}/10 über alle Einträge.`,
    helpedRows,
    'Trage im Tages-Check oder Drang-Eintrag ein, was geholfen hat.',
  ));

  const timeRows = [
    ...analysis.weekdays.map((item) => ({
      label: `Wochentag: ${item.label}`,
      meta: `Ø Drang ${formatDecimal(item.avg)}/10 · ${item.count} Tages-Checks`,
      tag: '',
    })),
    ...analysis.timeBuckets.map((item) => ({
      label: `Tageszeit: ${item.label}`,
      meta: `Ø Drang ${formatDecimal(item.avg)}/10 · ${item.count} Drang-Einträge`,
      tag: '',
    })),
  ];
  grid.appendChild(createHelpAnalysisBlock(
    'Wann der Drang stark ist',
    'Nur Gruppen mit mindestens 2 Einträgen.',
    timeRows,
    'Noch zu wenige Einträge für ein Muster nach Wochentag oder Tageszeit.',
  ));

  container.appendChild(grid);
  const hint = document.createElement('p');
  hint.className = 'daily-insights-hint';
  hint.textContent = 'Nur eine Beobachtung aus deinen Einträgen – keine Diagnose und kein Beweis.';
  container.appendChild(hint);
}

function getWeeklyAutoMarker() {
  const marker = loadJSON(WEEKLY_AUTO_KEY, null);
  return marker && typeof marker === 'object' ? marker : null;
}

function maybeAutoPrefillWeekly() {
  const summary = buildDailySummary();
  if (!summary) return;
  const fields = ['weeklyGood', 'weeklyHard', 'weeklyChange'].map((id) => document.getElementById(id));
  if (fields.some((field) => !field)) return;
  const note = $('#weeklyPrefillNote');
  const marker = getWeeklyAutoMarker();
  const signature = `${todayISO()}:${summary.count}:${summary.entries[0]?.date || ''}`;
  const hasContent = fields.some((field) => field.value.trim());
  if (hasContent) {
    if (note && marker && marker.signature === signature) note.hidden = false;
    return;
  }
  if (marker && marker.signature === signature) return;
  const texts = buildWeeklyInsightTexts(summary);
  fields[0].value = texts.good;
  fields[1].value = texts.hard;
  fields[2].value = texts.change;
  saveWeeklyDraftFromForm();
  try {
    localStorage.setItem(WEEKLY_AUTO_KEY, JSON.stringify({ signature, date: todayISO() }));
  } catch {
    /* ignorieren */
  }
  if (note) note.hidden = false;
}

function applyDailyInsightsToWeekly() {
  const summary = buildDailySummary();
  if (!summary) {
    showToast('Noch keine Tages-Checks in den letzten 7 Tagen.');
    return;
  }
  const texts = buildWeeklyInsightTexts(summary);
  const mapping = [
    ['weeklyGood', texts.good],
    ['weeklyHard', texts.hard],
    ['weeklyChange', texts.change],
  ];
  let appended = false;
  mapping.forEach(([id, text]) => {
    const field = document.getElementById(id);
    if (!field || !text) return;
    const current = field.value.trim();
    if (!current) {
      field.value = text;
    } else if (!current.includes(text)) {
      field.value = `${current}\n\n${text}`;
      appended = true;
    }
  });
  saveWeeklyDraftFromForm();
  const prefNote = $('#weeklyPrefillNote');
  if (prefNote) prefNote.hidden = false;
  $('#weeklyGood')?.focus({ preventScroll: true });
  showToast(appended ? 'Erkenntnisse an deine Wochen-Check-Felder angehängt.' : 'Erkenntnisse in den Wochen-Check übernommen.');
}

function renderWeeklyInsights() {
  const container = $('#weeklyInsights');
  if (!container) return;
  container.innerHTML = '';

  const summary = buildDailySummary();
  const head = document.createElement('div');
  head.className = 'weekly-insights-head';
  const titleWrap = document.createElement('div');
  const kicker = document.createElement('span');
  kicker.className = 'weekly-insights-kicker';
  kicker.textContent = 'AUS DEINEN TAGES-CHECKS';
  const title = document.createElement('p');
  title.className = 'weekly-insights-title';
  title.textContent = 'Was die letzten 7 Tage zeigen';
  titleWrap.append(kicker, title);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-mini';
  button.id = 'applyDailyInsights';
  button.textContent = 'Erkenntnisse übernehmen';
  head.append(titleWrap, button);
  container.appendChild(head);

  const body = document.createElement('div');
  body.className = 'weekly-insights-body';
  if (!summary) {
    button.disabled = true;
    const empty = document.createElement('p');
    empty.className = 'weekly-insights-empty';
    empty.textContent = 'Noch keine Tages-Checks in den letzten 7 Tagen. Sobald du einen Eintrag speicherst, erscheint hier eine Zusammenfassung. Der Wochen-Check funktioniert auch ohne.';
    body.appendChild(empty);
    container.appendChild(body);
    return;
  }

  const countLine = document.createElement('p');
  countLine.textContent = `${summary.count} ${summary.count === 1 ? 'Eintrag' : 'Einträge'} in den letzten 7 Tagen. Lücken sind okay.`;
  body.appendChild(countLine);

  const chips = document.createElement('div');
  chips.className = 'insight-chips';
  [
    ['Drang Ø', `${formatDecimal(summary.avgUrge)}/10`],
    ['Schlaf Ø', `${formatDecimal(summary.avgSleep)}/5`],
  ].forEach(([label, value]) => {
    const chip = document.createElement('span');
    chip.className = 'insight-chip';
    const strong = document.createElement('strong');
    strong.textContent = `${label} ${value}`;
    chip.appendChild(strong);
    chips.appendChild(chip);
  });
  body.appendChild(chips);

  if (summary.difficult.length) {
    const paragraph = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = 'Schwierig: ';
    paragraph.append(strong, summary.difficult.join(' · '));
    body.appendChild(paragraph);
  }
  if (summary.helped.length) {
    const paragraph = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = 'Geholfen: ';
    paragraph.append(strong, summary.helped.join(' · '));
    body.appendChild(paragraph);
  }
  if (summary.triggerCounts.length) {
    const paragraph = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = 'Auslöser: ';
    paragraph.append(strong, summary.triggerCounts.map((tag) => `${tag.label} (${tag.count}×)`).join(' · '));
    body.appendChild(paragraph);
  }

  const hint = document.createElement('p');
  hint.className = 'weekly-insights-hint';
  hint.textContent = 'Der Button trägt eine kurze Zusammenfassung in die drei Felder unten ein. Du kannst sie danach frei ändern.';
  body.appendChild(hint);
  container.appendChild(body);
  button.addEventListener('click', applyDailyInsightsToWeekly);
}

function initDaily() {
  const form = $('#dailyForm');
  if (!form) return;

  const triggerContainer = $('#dailyTriggers');
  if (triggerContainer) {
    triggerContainer.innerHTML = TRIGGER_TAGS.map((tag) => `
      <label class="trigger-chip">
        <input type="checkbox" value="${tag.id}">
        <span>${tag.label}</span>
      </label>`).join('');
    triggerContainer.addEventListener('change', saveDailyDraftFromForm);
  }

  prefillDailyForm();
  renderDailyHistory();
  renderDailyInsights();
  renderDailyTrend();

  ['dailyUrge', 'dailySleep'].forEach((id) => {
    const input = document.getElementById(id);
    input?.addEventListener('input', () => {
      updateDailySliderUI(input);
      saveDailyDraftFromForm();
    });
  });

  ['dailyDifficult', 'dailyHelped'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', saveDailyDraftFromForm);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const today = todayISO();
    const urge = Math.max(0, Math.min(10, Math.round(Number($('#dailyUrge')?.value) || 0)));
    const sleepValue = Math.round(Number($('#dailySleep')?.value));
    const sleep = Math.max(1, Math.min(5, Number.isFinite(sleepValue) ? sleepValue : 3));
    const entry = {
      date: today,
      urge,
      sleep,
      triggers: normalizeTriggers(getSelectedTriggerIds()),
      difficult: ($('#dailyDifficult')?.value || '').trim().slice(0, 280),
      helped: ($('#dailyHelped')?.value || '').trim().slice(0, 280),
    };
    const existing = state.daily.some((item) => item.date === today);
    state.daily = existing
      ? state.daily.map((item) => (item.date === today ? entry : item))
      : [entry, ...state.daily];
    state.daily = state.daily.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60);
    saveJSON(STORAGE_KEYS.daily, state.daily);
    removeKey(STORAGE_KEYS.dailyDraft);
    prefillDailyForm();
    renderDailyHistory();
    renderDailyInsights();
    renderDailyTrend();
    renderWeeklyInsights();
    renderHelpAnalysis();
    updateTodayFocus();
    showToast(existing ? 'Tages-Check für heute aktualisiert.' : 'Tages-Check gespeichert. Lücken sind okay.');
  });
}

/* --------------------------------------------------------------------------
   Wochen-Check
   -------------------------------------------------------------------------- */

function renderReviewHistory() {
  const container = $('#weeklyHistory');
  if (!container) return;
  container.innerHTML = '';

  if (state.reviews.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Noch kein Eintrag. Dein erster Wochen-Check erscheint hier und bleibt lokal gespeichert.';
    container.appendChild(empty);
    return;
  }

  state.reviews.forEach((review) => {
    const item = document.createElement('article');
    item.className = 'history-item';

    const date = document.createElement('div');
    date.className = 'history-date';
    date.textContent = review.date || 'Wochen-Check';
    item.appendChild(date);

    const rows = [
      ['Gut', review.good],
      ['Schwer', review.hard],
      ['Neu', review.change],
    ];
    rows.forEach(([label, value]) => {
      if (!value.trim()) return;
      const paragraph = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      paragraph.appendChild(strong);
      paragraph.appendChild(document.createTextNode(value.trim()));
      item.appendChild(paragraph);
    });

    container.appendChild(item);
  });
}

function loadWeeklyDraft() {
  const draft = loadJSON(STORAGE_KEYS.weeklyDraft, null);
  if (!draft || typeof draft !== 'object') return null;
  const normalized = {
    good: String(draft.good || '').slice(0, 600),
    hard: String(draft.hard || '').slice(0, 600),
    change: String(draft.change || '').slice(0, 600),
  };
  if (!normalized.good.trim() && !normalized.hard.trim() && !normalized.change.trim()) return null;
  return normalized;
}

function saveWeeklyDraftFromForm() {
  const draft = {
    good: ($('#weeklyGood')?.value || '').slice(0, 600),
    hard: ($('#weeklyHard')?.value || '').slice(0, 600),
    change: ($('#weeklyChange')?.value || '').slice(0, 600),
  };
  if (!draft.good.trim() && !draft.hard.trim() && !draft.change.trim()) {
    removeKey(STORAGE_KEYS.weeklyDraft);
    return;
  }
  saveJSON(STORAGE_KEYS.weeklyDraft, draft);
}

function restoreWeeklyDraft() {
  const draft = loadWeeklyDraft();
  if (!draft) return;
  const good = $('#weeklyGood');
  const hard = $('#weeklyHard');
  const change = $('#weeklyChange');
  if (good) good.value = draft.good;
  if (hard) hard.value = draft.hard;
  if (change) change.value = draft.change;
}

function showWeeklyNextStep(review) {
  const panel = $('#weeklyNextStep');
  if (!panel || !review) return;
  const whenInput = $('#weeklyRuleWhen');
  const thenInput = $('#weeklyRuleThen');
  const hint = $('#weeklyRuleHint');
  const when = String(review.hard || review.good || '').trim().slice(0, 220);
  const then = String(review.change || review.good || review.hard || '').trim().slice(0, 220);
  if (whenInput) whenInput.value = when;
  if (thenInput) thenInput.value = then;
  if (hint) hint.textContent = when && then
    ? 'Wird in Werkzeug 02 gespeichert, wenn dort ein Platz frei ist.'
    : 'Fülle WENN und DANN aus, dann kannst du die Regel speichern.';
  panel.hidden = false;
}

function initWeeklyNextStep() {
  const panel = $('#weeklyNextStep');
  if (!panel) return;

  $('#hideWeeklyNextStep')?.addEventListener('click', () => {
    panel.hidden = true;
  });

  $('#saveWeeklyRule')?.addEventListener('click', () => {
    const when = $('#weeklyRuleWhen')?.value.trim() || '';
    const then = $('#weeklyRuleThen')?.value.trim() || '';
    const hint = $('#weeklyRuleHint');
    if (!when || !then) {
      showToast('Fülle WENN und DANN aus.');
      (when ? $('#weeklyRuleThen') : $('#weeklyRuleWhen'))?.focus();
      return;
    }
    const result = addIfThenRule(when, then);
    if (result.ok) {
      if (hint) hint.textContent = `Gespeichert als Wenn-Dann-Plan 0${result.index + 1}.`;
      panel.hidden = true;
      showToast('Wenn-Dann-Plan gespeichert.');
    } else if (result.reason === 'full') {
      if (hint) hint.textContent = 'Alle drei Wenn-Dann-Plätze sind belegt. Passe sie in Werkzeug 02 an.';
      showToast('Alle drei Wenn-Dann-Plätze sind belegt.');
    } else {
      showToast('Fülle WENN und DANN aus.');
    }
  });
}

function initWeekly() {
  const form = $('#weeklyForm');
  if (!form) return;

  renderReviewHistory();
  renderWeeklyInsights();
  restoreWeeklyDraft();
  maybeAutoPrefillWeekly();
  initWeeklyNextStep();
  form.addEventListener('input', saveWeeklyDraftFromForm);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const good = $('#weeklyGood')?.value.trim() || '';
    const hard = $('#weeklyHard')?.value.trim() || '';
    const change = $('#weeklyChange')?.value.trim() || '';

    if (!good && !hard && !change) {
      showToast('Schreibe zuerst etwas in mindestens ein Feld.');
      return;
    }

    const now = new Date();
    const entry = {
      id: now.getTime(),
      date: now.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }),
      good: good.slice(0, 600),
      hard: hard.slice(0, 600),
      change: change.slice(0, 600),
    };

    state.reviews = [entry, ...state.reviews].slice(0, 8);
    saveJSON(STORAGE_KEYS.reviews, state.reviews);
    renderReviewHistory();
    form.reset();
    removeKey(STORAGE_KEYS.weeklyDraft);
    const prefNote = $('#weeklyPrefillNote');
    if (prefNote) prefNote.hidden = true;
    showWeeklyNextStep(entry);
    showToast('Wochen-Check gespeichert.');
  });
}

/* --------------------------------------------------------------------------
   Rückfall-Check
   -------------------------------------------------------------------------- */

let lastRelapseForRule = null;

function renderRelapseHistory() {
  const container = $('#relapseHistory');
  if (!container) return;
  container.innerHTML = '';

  if (state.relapses.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Noch kein Eintrag. Wenn du einen Check speicherst, erscheint er hier – ohne Wertung.';
    container.appendChild(empty);
    return;
  }

  state.relapses.slice(0, 5).forEach((relapse) => {
    const item = document.createElement('article');
    item.className = 'history-item';
    const date = document.createElement('div');
    date.className = 'history-date';
    date.textContent = relapse.date || 'Rückfall-Check';
    item.appendChild(date);

    [
      ['Passiert', relapse.what],
      ['Auslöser', relapse.trigger],
      ['Nächstes Mal', relapse.next],
    ].forEach(([label, value]) => {
      if (!value.trim()) return;
      const paragraph = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      paragraph.append(strong, value.trim());
      item.appendChild(paragraph);
    });
    container.appendChild(item);
  });
}

function normalizeTriggerText(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function countRelapsesWithTrigger(trigger) {
  const key = normalizeTriggerText(trigger);
  if (!key) return 0;
  return state.relapses.filter((relapse) => normalizeTriggerText(relapse.trigger) === key).length;
}

function showRelapseResult(entry) {
  lastRelapseForRule = entry;
  const result = $('#relapseResult');
  const button = $('#relapseAddRule');
  const hint = $('#relapseRuleHint');
  if (!result) return;
  const canBuildRule = Boolean(entry.trigger.trim() && entry.next.trim());
  const repeats = countRelapsesWithTrigger(entry.trigger);
  result.hidden = false;
  if (button) button.disabled = !canBuildRule;
  if (hint) {
    if (canBuildRule) {
      hint.textContent = repeats >= 2
        ? `Dieser Auslöser kam ${repeats}-mal vor. Willst du dafür einen Wenn-Dann-Plan anlegen?`
        : 'Aus deinem Auslöser und dem nächsten Schritt wird eine Regel.';
    } else if (repeats >= 2) {
      hint.textContent = `Dieser Auslöser kam ${repeats}-mal vor. Ergänze „Was hilft beim nächsten Mal?“, dann kannst du eine Regel daraus machen.`;
    } else {
      hint.textContent = 'Für eine Wenn-Dann-Regel brauchst du Auslöser und nächsten Schritt.';
    }
  }
}

function initRelapse() {
  const form = $('#relapseForm');
  if (!form) return;
  renderRelapseHistory();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const what = ($('#relapseWhat')?.value || '').trim().slice(0, 280);
    const trigger = ($('#relapseTrigger')?.value || '').trim().slice(0, 220);
    const next = ($('#relapseNext')?.value || '').trim().slice(0, 220);

    if (!what && !trigger && !next) {
      showToast('Schreibe zuerst etwas in mindestens ein Feld.');
      return;
    }

    const now = new Date();
    const entry = {
      id: now.getTime(),
      date: now.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }),
      what,
      trigger,
      next,
    };
    state.relapses = [entry, ...state.relapses].slice(0, 20);
    saveJSON(STORAGE_KEYS.relapse, state.relapses);
    renderRelapseHistory();
    form.reset();
    showRelapseResult(entry);
    showToast('Rückfall-Check gespeichert. Dein Fortschritt bleibt.');
  });

  $('#relapseAddRule')?.addEventListener('click', () => {
    if (!lastRelapseForRule) return;
    const hint = $('#relapseRuleHint');
    const button = $('#relapseAddRule');
    const result = addIfThenRule(lastRelapseForRule.trigger, lastRelapseForRule.next);
    if (result.ok) {
      if (button) button.disabled = true;
      if (hint) hint.textContent = `Als Wenn-Dann-Plan 0${result.index + 1} gespeichert. Du findest ihn in Werkzeug 02 und in der Sofort-Hilfe.`;
      showToast('Als Wenn-Dann-Plan gespeichert.');
    } else if (result.reason === 'full') {
      if (hint) hint.textContent = 'Alle drei Wenn-Dann-Plätze sind belegt. Passe sie in Werkzeug 02 an.';
      showToast('Alle drei Wenn-Dann-Plätze sind belegt.');
    } else if (hint) {
      hint.textContent = 'Für eine Regel brauchst du Auslöser und nächsten Schritt.';
    }
  });

  $('#relapseCloseResult')?.addEventListener('click', () => {
    const result = $('#relapseResult');
    if (result) result.hidden = true;
  });
}

/* --------------------------------------------------------------------------
   Drang-Protokoll
   -------------------------------------------------------------------------- */

function nowLocalDateTimeValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function formatUrgeLogTime(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(value || ''));
  if (!match) return 'Ohne Zeitangabe';
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00`);
  if (Number.isNaN(date.getTime())) return 'Ohne Zeitangabe';
  const time = `${match[4]}:${match[5]} Uhr`;
  if (`${match[1]}-${match[2]}-${match[3]}` === todayISO()) return `Heute · ${time}`;
  return `${date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })} · ${time}`;
}

function updateUrgeLogSliderUI() {
  const input = $('#urgeLogStrength');
  const output = $('#urgeLogStrengthValue');
  if (!input) return;
  const value = Number(input.value);
  if (output) output.textContent = `${value} / 10`;
  input.style.setProperty('--pct', `${Math.max(0, Math.min(100, value * 10))}%`);
}

function renderUrgeLogHistory() {
  const container = $('#urgeLogHistory');
  if (!container) return;
  container.innerHTML = '';

  if (state.urges.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Noch kein Drang-Eintrag. Wenn du einen Drang festhältst, erscheint er hier – ohne Rückfall-Etikett.';
    container.appendChild(empty);
    return;
  }

  state.urges.slice(0, 8).forEach((entry) => {
    const item = document.createElement('article');
    item.className = 'history-item';
    const time = document.createElement('div');
    time.className = 'history-date';
    time.textContent = formatUrgeLogTime(entry.time);
    item.appendChild(time);

    [
      ['Stärke', `${entry.strength}/10`],
      ['Auslöser', entry.trigger],
      ['Geholfen', entry.helped],
    ].forEach(([label, value]) => {
      if (!String(value || '').trim()) return;
      const paragraph = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      paragraph.append(strong, String(value).trim());
      item.appendChild(paragraph);
    });
    container.appendChild(item);
  });
}

function initUrgeLog() {
  const form = $('#urgeLogForm');
  if (!form) return;
  const timeInput = $('#urgeLogTime');
  const strength = $('#urgeLogStrength');
  if (timeInput && !timeInput.value) timeInput.value = nowLocalDateTimeValue();
  if (strength) strength.value = '5';
  updateUrgeLogSliderUI();
  renderUrgeLogHistory();
  strength?.addEventListener('input', updateUrgeLogSliderUI);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const trigger = ($('#urgeLogTrigger')?.value || '').trim().slice(0, 220);
    const helped = ($('#urgeLogHelped')?.value || '').trim().slice(0, 220);
    if (!trigger && !helped) {
      showToast('Beschreibe kurz den Auslöser oder was geholfen hat.');
      (trigger ? $('#urgeLogHelped') : $('#urgeLogTrigger'))?.focus();
      return;
    }
    const strengthRaw = Math.round(Number(strength?.value));
    const timeRaw = timeInput?.value || '';
    const entry = {
      id: Date.now(),
      time: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(timeRaw) ? timeRaw : nowLocalDateTimeValue(),
      strength: Math.max(0, Math.min(10, Number.isFinite(strengthRaw) ? strengthRaw : 5)),
      trigger,
      helped,
    };
    state.urges = normalizeUrges([entry, ...state.urges]);
    saveJSON(STORAGE_KEYS.urges, state.urges);
    renderUrgeLogHistory();
    renderHelpAnalysis();
    form.reset();
    if (timeInput) timeInput.value = nowLocalDateTimeValue();
    if (strength) strength.value = '5';
    updateUrgeLogSliderUI();
    showToast('Drang-Eintrag gespeichert. Kein Rückfall – nur ein Datenpunkt.');
  });
}

/* --------------------------------------------------------------------------
   Erfolge
   -------------------------------------------------------------------------- */

function formatWinDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString || 'Erfolg';
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' });
}

function getSelectedWinTags() {
  return $all('#winTags input:checked').map((input) => input.value);
}

function renderWinHistory() {
  const container = $('#winHistory');
  if (!container) return;
  container.innerHTML = '';
  if (state.wins.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'Noch kein Erfolg notiert. Auch kleine Dinge zählen: besserer Schlaf, ein ruhiger Abend, ein ehrliches Gespräch.';
    container.appendChild(empty);
    return;
  }
  state.wins.forEach((win) => {
    const item = document.createElement('article');
    item.className = 'history-item';
    const date = document.createElement('div');
    date.className = 'history-date';
    date.textContent = formatWinDate(win.date);
    item.appendChild(date);
    if (win.tags.length) {
      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'daily-entry-tags win-tags';
      WIN_TAGS.filter((tag) => win.tags.includes(tag.id)).forEach((tag) => {
        const chip = document.createElement('span');
        chip.className = 'daily-tag';
        chip.textContent = tag.label;
        tagsWrap.appendChild(chip);
      });
      item.appendChild(tagsWrap);
    }
    const paragraph = document.createElement('p');
    paragraph.textContent = win.text;
    item.appendChild(paragraph);
    container.appendChild(item);
  });
}

function updateTodayWin() {
  const wrap = $('#todayWin');
  if (!wrap) return;
  const latest = state.wins[0];
  if (!latest) {
    wrap.hidden = true;
    return;
  }
  const text = $('#todayWinText');
  const meta = $('#todayWinMeta');
  if (text) text.textContent = latest.text;
  if (meta) {
    const labels = WIN_TAGS.filter((tag) => latest.tags.includes(tag.id)).map((tag) => tag.label);
    meta.textContent = `${formatWinDate(latest.date)}${labels.length ? ` · ${labels.join(', ')}` : ''}`;
  }
  wrap.hidden = false;
}

function initWins() {
  const form = $('#winForm');
  if (!form) return;
  const tags = $('#winTags');
  if (tags) {
    tags.innerHTML = WIN_TAGS.map((tag) => `
      <label class="trigger-chip">
        <input type="checkbox" value="${tag.id}">
        <span>${tag.label}</span>
      </label>`).join('');
  }
  renderWinHistory();
  updateTodayWin();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = ($('#winText')?.value || '').trim().slice(0, 280);
    if (!text) {
      showToast('Schreibe zuerst einen Satz darüber, was besser geworden ist.');
      $('#winText')?.focus();
      return;
    }
    const entry = {
      id: Date.now(),
      date: todayISO(),
      tags: normalizeWinTags(getSelectedWinTags()),
      text,
    };
    state.wins = normalizeWins([entry, ...state.wins]);
    saveJSON(STORAGE_KEYS.wins, state.wins);
    form.reset();
    renderWinHistory();
    updateTodayFocus();
    showToast('Erfolg festgehalten. Das bleibt.');
  });

  $('#todayWinBtn')?.addEventListener('click', () => goToViewAndScroll('tools', 'winsTool'));
}

/* --------------------------------------------------------------------------
   Sicherung (Export & Import)
   -------------------------------------------------------------------------- */

const BACKUP_FORMAT = 'ausweg-backup';
const BACKUP_VERSION = 1;
const BACKUP_TEXT_KEYS = [STORAGE_KEYS.plan, STORAGE_KEYS.draft];

function getBackupKeys() {
  return Object.values(STORAGE_KEYS);
}

function collectBackupData() {
  const data = {};
  getBackupKeys().forEach((key) => {
    if (BACKUP_TEXT_KEYS.includes(key)) {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) data[key] = raw;
      } catch {
        /* ignorieren */
      }
    } else {
      const value = loadJSON(key, null);
      if (value !== null && value !== undefined) data[key] = value;
    }
  });
  return data;
}

function mergeByKey(current, incoming, keyFn) {
  const map = new Map();
  incoming.forEach((item) => map.set(keyFn(item), item));
  current.forEach((item) => map.set(keyFn(item), item));
  return [...map.values()];
}

function applyBackupMerge(rawData) {
  const has = (key) => Object.prototype.hasOwnProperty.call(rawData, key);

  const backupTasks = rawData[STORAGE_KEYS.tasks];
  if (backupTasks && typeof backupTasks === 'object' && !Array.isArray(backupTasks)) {
    state.tasks = { ...backupTasks, ...state.tasks };
    saveJSON(STORAGE_KEYS.tasks, state.tasks);
  }

  if (has(STORAGE_KEYS.profile)) {
    const incoming = normalizeProfile(rawData[STORAGE_KEYS.profile]);
    const currentEmpty = !state.profile.why.trim() && !state.profile.vision.trim() && !state.profile.sentence.trim();
    if (currentEmpty) {
      state.profile = incoming;
    } else {
      ['why', 'vision', 'sentence'].forEach((field) => {
        if (!state.profile[field].trim() && incoming[field].trim()) state.profile[field] = incoming[field];
      });
    }
    saveJSON(STORAGE_KEYS.profile, state.profile);
  }

  if (has(STORAGE_KEYS.ifthen)) {
    const incoming = normalizeIfThen(rawData[STORAGE_KEYS.ifthen]);
    state.ifthen = state.ifthen.map((row, index) => (row.when.trim() || row.then.trim() ? row : incoming[index]));
    saveJSON(STORAGE_KEYS.ifthen, state.ifthen);
  }

  if (has(STORAGE_KEYS.emergency)) {
    const currentIsDefault = JSON.stringify(state.emergency.exits) === JSON.stringify(DEFAULT_NOTFALL_EXITS);
    if (currentIsDefault) {
      state.emergency = normalizeEmergency(rawData[STORAGE_KEYS.emergency]);
      saveJSON(STORAGE_KEYS.emergency, state.emergency);
    }
  }

  if (has(STORAGE_KEYS.daily)) {
    state.daily = normalizeDaily(mergeByKey(state.daily, normalizeDaily(rawData[STORAGE_KEYS.daily]), (item) => item.date));
    saveJSON(STORAGE_KEYS.daily, state.daily);
  }
  if (has(STORAGE_KEYS.reviews)) {
    state.reviews = normalizeReviews(mergeByKey(state.reviews, normalizeReviews(rawData[STORAGE_KEYS.reviews]), (item) => item.id));
    saveJSON(STORAGE_KEYS.reviews, state.reviews);
  }
  if (has(STORAGE_KEYS.relapse)) {
    state.relapses = normalizeRelapses(mergeByKey(state.relapses, normalizeRelapses(rawData[STORAGE_KEYS.relapse]), (item) => item.id));
    saveJSON(STORAGE_KEYS.relapse, state.relapses);
  }
  if (has(STORAGE_KEYS.urges)) {
    state.urges = normalizeUrges(mergeByKey(state.urges, normalizeUrges(rawData[STORAGE_KEYS.urges]), (item) => item.id));
    saveJSON(STORAGE_KEYS.urges, state.urges);
  }
  if (has(STORAGE_KEYS.wins)) {
    state.wins = normalizeWins(mergeByKey(state.wins, normalizeWins(rawData[STORAGE_KEYS.wins]), (item) => item.id));
    saveJSON(STORAGE_KEYS.wins, state.wins);
  }
  if (has(STORAGE_KEYS.reminder)) {
    state.reminder = normalizeReminder(rawData[STORAGE_KEYS.reminder]);
    saveJSON(STORAGE_KEYS.reminder, state.reminder);
    updateReminderPreview();
    const reminderInput = $('#reminderTime');
    if (reminderInput) reminderInput.value = state.reminder.time;
  }
  if (has(STORAGE_KEYS.reminders)) {
    state.reminders = normalizeReminders(rawData[STORAGE_KEYS.reminders]);
    saveJSON(STORAGE_KEYS.reminders, state.reminders);
  }

  if (has(STORAGE_KEYS.plan) && typeof rawData[STORAGE_KEYS.plan] === 'string' && rawData[STORAGE_KEYS.plan].trim()) {
    let existingPlan = '';
    try {
      existingPlan = localStorage.getItem(STORAGE_KEYS.plan) || '';
    } catch {
      existingPlan = '';
    }
    if (!existingPlan.trim()) saveText(STORAGE_KEYS.plan, rawData[STORAGE_KEYS.plan]);
  }
}

function applyBackupReplace(rawData) {
  let lockValue = null;
  try {
    lockValue = localStorage.getItem(LOCK_KEY);
    Object.keys(localStorage)
      .filter((key) => key.startsWith('ausweg.'))
      .forEach((key) => localStorage.removeItem(key));
    if (lockValue !== null) localStorage.setItem(LOCK_KEY, lockValue);
  } catch {
    /* ignorieren */
  }
  getBackupKeys().forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(rawData, key)) return;
    const value = rawData[key];
    if (BACKUP_TEXT_KEYS.includes(key)) {
      if (typeof value === 'string') saveText(key, value);
    } else if (value !== null && value !== undefined) {
      saveJSON(key, value);
    }
  });
}

function parseBackupFile(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || parsed.format !== BACKUP_FORMAT || parsed.version !== BACKUP_VERSION) return null;
  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) return null;
  const allowed = new Set(getBackupKeys());
  const data = {};
  Object.keys(parsed.data).forEach((key) => {
    if (allowed.has(key)) data[key] = parsed.data[key];
  });
  if (Object.keys(data).length === 0) return null;
  return { data, exportedAt: String(parsed.exportedAt || '') };
}

function storeNotice(message) {
  try {
    sessionStorage.setItem('ausweg.notice', message);
  } catch {
    /* ignorieren */
  }
}

function showStoredNotice() {
  try {
    const notice = sessionStorage.getItem('ausweg.notice');
    if (notice) {
      sessionStorage.removeItem('ausweg.notice');
      showToast(notice);
    }
  } catch {
    /* ignorieren */
  }
}

function initBackup() {
  const exportButton = $('#exportBackup');
  if (!exportButton) return;
  const input = $('#backupInput');

  exportButton.addEventListener('click', () => {
    const backup = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      app: 'AUSWEG',
      appVersion: APP_VERSION,
      exportedAt: new Date().toISOString(),
      data: collectBackupData(),
    };
    downloadFile(JSON.stringify(backup, null, 2), `ausweg-sicherung-${todayISO()}.json`, 'application/json;charset=utf-8');
    showToast('Sicherung heruntergeladen. Bewahre die Datei sicher auf.');
  });

  $('#importMergeBtn')?.addEventListener('click', () => {
    pendingImportMode = 'merge';
    input?.click();
  });
  $('#importReplaceBtn')?.addEventListener('click', () => {
    pendingImportMode = 'replace';
    input?.click();
  });

  input?.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const backup = parseBackupFile(await file.text());
      if (!backup) {
        showToast('Das ist keine gültige AUSWEG-Sicherung.');
        return;
      }
      if (pendingImportMode === 'replace') {
        if (!window.confirm('Alle lokalen Daten durch die Sicherung ersetzen? Das kann nicht rückgängig gemacht werden.')) return;
        applyBackupReplace(backup.data);
        storeNotice('Sicherung übernommen. Alle lokalen Daten wurden ersetzt.');
      } else {
        applyBackupMerge(backup.data);
        storeNotice('Sicherung zusammengeführt. Fehlende Einträge wurden ergänzt.');
      }
      window.location.reload();
    } catch {
      showToast('Die Sicherungsdatei konnte nicht gelesen werden.');
    } finally {
      input.value = '';
    }
  });
}

/* --------------------------------------------------------------------------
   Kalender-Erinnerung
   -------------------------------------------------------------------------- */

function updateReminderPreview() {
  const preview = $('#reminderPreview');
  if (preview) preview.textContent = `Täglich um ${state.reminder.time} Uhr`;
}

function buildReminderCalendar(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const start = new Date();
  start.setHours(hours, minutes, 0, 0);
  if (start.getTime() <= Date.now()) start.setDate(start.getDate() + 1);
  const pad = (value) => String(value).padStart(2, '0');
  const dtstart = `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}T${pad(hours)}${pad(minutes)}00`;
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AUSWEG//Tages-Check-Erinnerung//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:ausweg-checkin@ausweg.local',
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${dtstart}`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:Tages-Check-in · AUSWEG',
    'DESCRIPTION:Kurz innehalten und eintragen, was heute geholfen hat.',
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Tages-Check-in in AUSWEG',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n') + '\r\n';
}

function initReminder() {
  const input = $('#reminderTime');
  if (!input) return;
  input.value = state.reminder.time;
  updateReminderPreview();

  input.addEventListener('input', () => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.value)) return;
    state.reminder.time = input.value;
    saveJSON(STORAGE_KEYS.reminder, state.reminder);
    updateReminderPreview();
  });

  input.addEventListener('change', () => {
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(input.value)) return;
    input.value = state.reminder.time;
    showToast('Bitte wähle eine gültige Uhrzeit.');
  });

  $('#downloadReminder')?.addEventListener('click', () => {
    downloadFile(buildReminderCalendar(state.reminder.time), 'ausweg-erinnerung.ics', 'text/calendar;charset=utf-8');
    showToast('Kalender-Erinnerung heruntergeladen.');
  });
}

/* --------------------------------------------------------------------------
   Lokale Benachrichtigungen
   -------------------------------------------------------------------------- */

function getNativeLocalNotifications() {
  try {
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    return plugin && typeof plugin.schedule === 'function' ? plugin : null;
  } catch {
    return null;
  }
}

function getReminderFiredMap() {
  const value = loadJSON(LOCAL_REMINDER_FIRED_KEY, null);
  return value && typeof value === 'object' ? value : {};
}

function buildNativeReminderNotifications() {
  const list = [];
  if (state.reminders.dailyEnabled) {
    const [hour, minute] = state.reminders.dailyTime.split(':').map(Number);
    list.push({
      id: LOCAL_REMINDER_IDS.daily,
      title: 'AUSWEG · Tages-Check',
      body: 'Kurz innehalten: Wie war der Tag? Was hat geholfen?',
      smallIcon: 'ic_stat_ausweg',
      schedule: { on: { hour, minute }, repeats: true, allowWhileIdle: true },
      isExactNotification: false,
    });
  }
  if (state.reminders.urgeEnabled) {
    const [hour, minute] = state.reminders.urgeTime.split(':').map(Number);
    list.push({
      id: LOCAL_REMINDER_IDS.urge,
      title: 'AUSWEG · Drang-Übung',
      body: 'Ein kurzer Moment für dich: 90 Sekunden atmen und den Drang beobachten.',
      smallIcon: 'ic_stat_ausweg',
      schedule: { on: { hour, minute }, repeats: true, allowWhileIdle: true },
      isExactNotification: false,
    });
  }
  return list;
}

function startWebReminderWatcher() {
  if (webReminderInterval) return;
  const check = () => {
    if (typeof Notification !== 'function' || Notification.permission !== 'granted') return;
    if (!state.reminders.dailyEnabled && !state.reminders.urgeEnabled) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = todayISO();
    const fired = getReminderFiredMap();
    let changed = false;
    const notify = (key, title, body) => {
      if (fired[key] === today) return;
      try {
        new Notification(title, { body, icon: './icons/icon-192.png', tag: `ausweg-${key}` });
        fired[key] = today;
        changed = true;
      } catch {
        /* Benachrichtigung ist optional. */
      }
    };
    if (state.reminders.dailyEnabled && state.reminders.dailyTime === time) {
      notify('daily', 'AUSWEG · Tages-Check', 'Kurz innehalten: Wie war der Tag? Was hat geholfen?');
    }
    if (state.reminders.urgeEnabled && state.reminders.urgeTime === time) {
      notify('urge', 'AUSWEG · Drang-Übung', 'Ein kurzer Moment für dich: 90 Sekunden atmen und den Drang beobachten.');
    }
    if (changed) saveJSON(LOCAL_REMINDER_FIRED_KEY, fired);
  };
  check();
  webReminderInterval = window.setInterval(check, 20000);
}

async function applyLocalReminders({ silent = false } = {}) {
  const enabledAny = state.reminders.dailyEnabled || state.reminders.urgeEnabled;
  const note = $('#localReminderNote');

  if (isNativePlatform()) {
    const plugin = getNativeLocalNotifications();
    if (!plugin) {
      if (note) note.textContent = 'Benachrichtigungen sind in dieser App-Version nicht verfügbar.';
      if (!silent) showToast('Benachrichtigungen sind nicht verfügbar.');
      return { ok: false };
    }
    try {
      let granted = false;
      if (silent) {
        const permissions = typeof plugin.checkPermissions === 'function' ? await plugin.checkPermissions() : null;
        granted = permissions && permissions.display === 'granted';
      } else {
        const permissions = typeof plugin.requestPermissions === 'function' ? await plugin.requestPermissions() : null;
        granted = permissions && permissions.display === 'granted';
      }
      if (enabledAny && !granted) {
        if (note) {
          note.textContent = silent
            ? 'Benachrichtigungen sind nicht erlaubt. Aktiviere sie in den Android-Einstellungen für AUSWEG.'
            : 'Benachrichtigungen sind nicht erlaubt. Erlaube sie in den Android-Einstellungen und tippe erneut auf „Erinnerungen übernehmen“.';
        }
        if (!silent) showToast('Benachrichtigungen sind nicht erlaubt.');
        return { ok: false, permission: false };
      }
      if (typeof plugin.cancel === 'function') {
        await plugin.cancel({
          notifications: [{ id: LOCAL_REMINDER_IDS.daily }, { id: LOCAL_REMINDER_IDS.urge }],
        }).catch(() => {});
      }
      if (enabledAny) {
        await plugin.schedule({ notifications: buildNativeReminderNotifications() });
      }
      if (note) {
        note.textContent = enabledAny
          ? 'Erinnerungen sind auf diesem Gerät geplant. Du kannst sie jederzeit ändern oder ausschalten.'
          : 'Lokale Erinnerungen sind ausgeschaltet.';
      }
      return { ok: true };
    } catch (error) {
      if (note) note.textContent = 'Erinnerungen konnten nicht geplant werden. Bitte versuche es erneut.';
      if (!silent) showToast('Erinnerungen konnten nicht geplant werden.');
      return { ok: false };
    }
  }

  const webDefault = 'Im Browser erscheinen Erinnerungen nur, solange AUSWEG geöffnet ist. Auf Android zuverlässig als lokale Benachrichtigung.';
  if (!enabledAny) {
    if (note) note.textContent = webDefault;
    return { ok: true };
  }
  if (typeof Notification !== 'function') {
    if (note) note.textContent = 'Dein Browser unterstützt keine Benachrichtigungen. Nutze die Kalender-Erinnerung.';
    if (!silent) showToast('Benachrichtigungen werden von diesem Browser nicht unterstützt.');
    return { ok: false };
  }
  if (!silent && Notification.permission !== 'granted') {
    let permission = 'denied';
    try {
      permission = await Notification.requestPermission();
    } catch {
      permission = 'denied';
    }
    if (permission !== 'granted') {
      if (note) note.textContent = 'Benachrichtigungen sind im Browser nicht erlaubt. Nutze die Kalender-Erinnerung.';
      showToast('Benachrichtigungen sind nicht erlaubt.');
      return { ok: false, permission: false };
    }
  }
  if (Notification.permission === 'granted') startWebReminderWatcher();
  if (note) {
    note.textContent = Notification.permission === 'granted'
      ? 'Im Browser erscheinen Erinnerungen nur, solange AUSWEG geöffnet ist. Auf Android zuverlässig als lokale Benachrichtigung.'
      : 'Im Browser nur nach Erlaubnis und solange AUSWEG geöffnet ist. Auf Android zuverlässig als lokale Benachrichtigung.';
  }
  return { ok: Notification.permission === 'granted' };
}

function initLocalReminders() {
  const form = $('#localReminderForm');
  if (!form) return;
  const dailyEnabled = $('#reminderDailyEnabled');
  const dailyTime = $('#reminderDailyTime');
  const urgeEnabled = $('#reminderUrgeEnabled');
  const urgeTime = $('#reminderUrgeTime');
  const badge = $('#localReminderBadge');
  const note = $('#localReminderNote');

  if (dailyEnabled) dailyEnabled.checked = state.reminders.dailyEnabled;
  if (dailyTime) dailyTime.value = state.reminders.dailyTime;
  if (urgeEnabled) urgeEnabled.checked = state.reminders.urgeEnabled;
  if (urgeTime) urgeTime.value = state.reminders.urgeTime;
  if (badge) badge.textContent = isNativePlatform() ? 'Android-Benachrichtigung' : 'Browser';
  if (note) {
    note.textContent = isNativePlatform()
      ? 'Erinnerungen erscheinen als lokale Benachrichtigung auf diesem Gerät. Standardmäßig aus.'
      : 'Im Browser erscheinen Erinnerungen nur, solange AUSWEG geöffnet ist. Auf Android zuverlässig als lokale Benachrichtigung.';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const dailyValue = dailyTime && /^([01]\d|2[0-3]):[0-5]\d$/.test(dailyTime.value) ? dailyTime.value : state.reminders.dailyTime;
    const urgeValue = urgeTime && /^([01]\d|2[0-3]):[0-5]\d$/.test(urgeTime.value) ? urgeTime.value : state.reminders.urgeTime;
    state.reminders = normalizeReminders({
      dailyEnabled: Boolean(dailyEnabled && dailyEnabled.checked),
      dailyTime: dailyValue,
      urgeEnabled: Boolean(urgeEnabled && urgeEnabled.checked),
      urgeTime: urgeValue,
    });
    saveJSON(STORAGE_KEYS.reminders, state.reminders);
    const result = await applyLocalReminders({ silent: false });
    if (result.ok) {
      showToast(state.reminders.dailyEnabled || state.reminders.urgeEnabled ? 'Erinnerungen gespeichert.' : 'Erinnerungen ausgeschaltet.');
    }
  });

  if (state.reminders.dailyEnabled || state.reminders.urgeEnabled) {
    applyLocalReminders({ silent: true });
  }
}

/* --------------------------------------------------------------------------
   App-Sperre mit Fingerabdruck / Geräte-PIN
   -------------------------------------------------------------------------- */

function getNativeLockPlugin() {
  try {
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AuswegLock;
    return plugin && typeof plugin.authenticate === 'function' ? plugin : null;
  } catch {
    return null;
  }
}

function isLockSupported() {
  return isNativePlatform() && Boolean(getNativeLockPlugin());
}

function loadLockSetting() {
  const value = loadJSON(LOCK_KEY, null);
  return Boolean(value && value.enabled);
}

function saveLockSetting(enabled) {
  saveJSON(LOCK_KEY, { enabled: Boolean(enabled) });
}

function setLockOverlay(visible) {
  const overlay = $('#appLock');
  if (!overlay) return;
  overlay.hidden = !visible;
  appLocked = visible;
  document.body.style.overflow = visible ? 'hidden' : '';
  if (visible) $('#appLockUnlock')?.focus({ preventScroll: true });
}

async function authenticateNativeLock() {
  const plugin = getNativeLockPlugin();
  if (!plugin) return { ok: false, reason: 'unavailable' };
  try {
    return await plugin.authenticate();
  } catch {
    return { ok: false, reason: 'error' };
  }
}

async function promptAppUnlock({ auto = false } = {}) {
  if (!lockEnabled || !isLockSupported()) return;
  if (lockBusy) {
    setLockOverlay(true);
    return;
  }
  lockBusy = true;
  lockHiddenAt = 0;
  setLockOverlay(true);
  const status = $('#appLockStatus');
  const button = $('#appLockUnlock');
  if (button) button.disabled = true;
  if (status) status.textContent = auto ? 'Bitte bestätige deinen Fingerabdruck oder deine Geräte-PIN.' : 'Bitte bestätige, um zu entsperren.';
  const result = await authenticateNativeLock();
  if (result && result.ok) {
    lockHiddenAt = 0;
    setLockOverlay(false);
    if (status) status.textContent = '';
  } else if (status) {
    status.textContent = result && result.reason === 'unavailable'
      ? 'Fingerabdruck und Geräte-PIN sind auf diesem Gerät nicht eingerichtet.'
      : 'Nicht entsperrt. Tippe auf „Entsperren“, um es erneut zu versuchen.';
  }
  lockBusy = false;
  if (button) button.disabled = false;
}

async function initAppLock() {
  const toggle = $('#appLockToggle');
  const note = $('#appLockNote');
  const badge = $('#lockStatusBadge');
  lockEnabled = loadLockSetting();
  const plugin = getNativeLockPlugin();
  const nativeSupported = isNativePlatform() && Boolean(plugin);
  if (toggle) {
    toggle.disabled = true;
    toggle.checked = lockEnabled && nativeSupported;
  }
  if (badge) badge.textContent = nativeSupported ? 'Android-App' : 'Nur Android-App';
  if (!nativeSupported) {
    if (lockEnabled) {
      lockEnabled = false;
      saveLockSetting(false);
    }
    if (note) note.textContent = 'Nur in der Android-App verfügbar. Im Browser gibt es keinen Fingerabdruck-Schutz.';
    return;
  }

  let available = false;
  try {
    const result = typeof plugin.isAvailable === 'function' ? await plugin.isAvailable() : null;
    available = Boolean(result && result.available);
  } catch {
    available = false;
  }
  if (toggle) toggle.disabled = !available;
  if (!available) {
    if (badge) badge.textContent = 'Nicht verfügbar';
    if (note) note.textContent = 'Richte zuerst auf dem Gerät einen Fingerabdruck oder eine Bildschirmsperre ein.';
    if (lockEnabled) {
      lockEnabled = false;
      saveLockSetting(false);
      if (toggle) toggle.checked = false;
    }
    return;
  }
  if (note) {
    note.textContent = 'Beim Öffnen und nach 15 Sekunden im Hintergrund fragt AUSWEG nach Fingerabdruck oder Geräte-PIN. Die Einträge werden dadurch nicht verschlüsselt.';
  }
  if (toggle) toggle.checked = lockEnabled;
  if (lockEnabled) window.setTimeout(() => promptAppUnlock({ auto: true }), 120);

  toggle?.addEventListener('change', async () => {
    if (lockBusy) {
      toggle.checked = lockEnabled;
      return;
    }
    const want = Boolean(toggle.checked);
    lockBusy = true;
    toggle.disabled = true;
    if (note) note.textContent = 'Bitte mit Fingerabdruck oder Geräte-PIN bestätigen.';
    const result = await authenticateNativeLock();
    lockBusy = false;
    toggle.disabled = false;
    if (result && result.ok) {
      lockEnabled = want;
      saveLockSetting(want);
      toggle.checked = want;
      if (note) {
        note.textContent = 'Beim Öffnen und nach 15 Sekunden im Hintergrund fragt AUSWEG nach Fingerabdruck oder Geräte-PIN. Die Einträge werden dadurch nicht verschlüsselt.';
      }
      showToast(want ? 'App-Sperre eingeschaltet.' : 'App-Sperre ausgeschaltet.');
    } else {
      toggle.checked = lockEnabled;
      if (note) note.textContent = 'Nicht bestätigt. Einstellung bleibt unverändert.';
    }
  });

  $('#appLockUnlock')?.addEventListener('click', () => promptAppUnlock({ auto: false }));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      lockHiddenAt = Date.now();
      return;
    }
    const away = lockHiddenAt ? Date.now() - lockHiddenAt : 0;
    lockHiddenAt = 0;
    if (lockEnabled && !appLocked && away >= 15000) promptAppUnlock({ auto: true });
  });
}

/* --------------------------------------------------------------------------
   TikTok-Schutz (Android-Bedienungshilfe)
   -------------------------------------------------------------------------- */

const TIKTOK_GUARD_ACTIVE_NOTE = 'Der TikTok-Schutz ist aktiv. Sobald du TikTok öffnest, zeigt AUSWEG zuerst 20 Sekunden „Durchatmen“. Danach wählst du „TikTok öffnen“ oder „Schließen“. AUSWEG liest keine Bildschirminhalte.';
const TIKTOK_GUARD_OFF_NOTE = 'Der TikTok-Schutz ist ausgeschaltet. Schalte ihn ein, damit AUSWEG vor TikTok 20 Sekunden „Durchatmen“ zeigt.';
const TIKTOK_GUARD_MISSING_NOTE = 'Der Schalter ist an, aber die Android-Bedienungshilfe ist noch nicht aktiv. Öffne die Android-Einstellungen und schalte „AUSWEG · TikTok-Schutz“ ein. Auf Android 13 oder neuer musst du die Bedienungshilfe zuerst in den App-Infos über das Drei-Punkte-Menü „Eingeschränkte Einstellung zulassen“ freigeben.';

function getNativeTikTokPlugin() {
  try {
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AuswegTikTok;
    return plugin && typeof plugin.getStatus === 'function' ? plugin : null;
  } catch {
    return null;
  }
}

function tiktokGuardNote(status) {
  if (!status.enabled) return TIKTOK_GUARD_OFF_NOTE;
  if (!status.accessibilityEnabled) return TIKTOK_GUARD_MISSING_NOTE;
  return TIKTOK_GUARD_ACTIVE_NOTE;
}

async function initTikTokGuard() {
  const toggle = $('#tiktokGuardToggle');
  const badge = $('#tiktokGuardBadge');
  const note = $('#tiktokGuardNote');
  const actions = $('#tiktokGuardActions');
  if (!toggle) return;

  const plugin = getNativeTikTokPlugin();
  const nativeSupported = isNativePlatform() && Boolean(plugin);
  if (!nativeSupported) {
    toggle.disabled = true;
    toggle.checked = false;
    if (badge) badge.textContent = 'Nur Android-App';
    if (note) note.textContent = 'Nur in der Android-App verfügbar. Im Browser kann AUSWEG keine anderen Apps überlagern.';
    if (actions) actions.hidden = true;
    return;
  }

  toggle.disabled = true;
  let currentStatus = { enabled: false, accessibilityEnabled: false };

  const render = (status) => {
    currentStatus = {
      enabled: Boolean(status && status.enabled),
      accessibilityEnabled: Boolean(status && status.accessibilityEnabled),
    };
    toggle.checked = currentStatus.enabled;
    toggle.disabled = false;
    if (badge) {
      badge.textContent = currentStatus.enabled
        ? (currentStatus.accessibilityEnabled ? 'Aktiv' : 'Bedienungshilfe fehlt')
        : 'Aus';
    }
    if (note) note.textContent = tiktokGuardNote(currentStatus);
    if (actions) actions.hidden = !(currentStatus.enabled && !currentStatus.accessibilityEnabled);
  };

  const refresh = async () => {
    try {
      const status = await plugin.getStatus();
      render(status);
    } catch {
      if (note) note.textContent = 'Status konnte nicht gelesen werden. Bitte versuche es erneut.';
    }
  };

  const openSystemSettings = async () => {
    if (typeof plugin.openAccessibilitySettings !== 'function') return;
    try {
      await plugin.openAccessibilitySettings();
    } catch {
      /* Android-Einstellungen konnten nicht geöffnet werden. */
    }
  };

  $('#tiktokGuardSettingsBtn')?.addEventListener('click', openSystemSettings);

  toggle.addEventListener('change', async () => {
    const want = Boolean(toggle.checked);
    toggle.disabled = true;
    try {
      const status = await plugin.setEnabled({ enabled: want });
      render(status);
      if (want && currentStatus.enabled && !currentStatus.accessibilityEnabled) {
        showToast('TikTok-Schutz eingeschaltet. Bitte erlaube die Bedienungshilfe.');
        await openSystemSettings();
      } else {
        showToast(want ? 'TikTok-Schutz eingeschaltet.' : 'TikTok-Schutz ausgeschaltet.');
      }
    } catch {
      toggle.checked = currentStatus.enabled;
      toggle.disabled = false;
      if (note) note.textContent = 'Einstellung konnte nicht gespeichert werden. Bitte versuche es erneut.';
      showToast('Einstellung konnte nicht gespeichert werden.');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });

  await refresh();
}

/* --------------------------------------------------------------------------
   Android-Schnellzugriff „Drang jetzt“
   -------------------------------------------------------------------------- */

function handleShortcutAction(action) {
  if (action !== 'urge') return;
  setView('sofort');
  if (urgeState.completed) resetUrgeState();
  if (!urgeState.running) startOrPauseUrge();
  showToast('Drang-Timer gestartet.');
}

async function initShortcuts() {
  window.addEventListener('ausweg:shortcut', (event) => {
    const action = event && event.detail ? event.detail.action : '';
    if (action) handleShortcutAction(action);
  });
  if (!isNativePlatform()) return;
  try {
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AuswegShortcuts;
    if (plugin && typeof plugin.consumeLaunchAction === 'function') {
      const result = await plugin.consumeLaunchAction();
      if (result && result.action) window.setTimeout(() => handleShortcutAction(result.action), 200);
    }
  } catch {
    /* Schnellzugriff ist optional. */
  }
}

/* --------------------------------------------------------------------------
   Urge-Surfing-Timer
   -------------------------------------------------------------------------- */

function getUrgeStep(elapsed) {
  if (elapsed < 10) {
    return {
      index: 0,
      label: 'Schritt 1 von 5 · Abstand',
      text: 'Steh auf. Leg das Handy aus der Hand. Geh aus dem Raum.',
    };
  }
  if (elapsed < 30) {
    return {
      index: 1,
      label: 'Schritt 2 von 5 · Atmen',
      text: 'Atme langsam. Wo im Körper spürst du den Drang?',
    };
  }
  if (elapsed < 55) {
    return {
      index: 2,
      label: 'Schritt 3 von 5 · Beobachten',
      text: 'Beobachte die Welle. Sie steigt – und sie fällt wieder.',
    };
  }
  if (elapsed < 75) {
    const sentence = state.profile.sentence.trim();
    return {
      index: 3,
      label: 'Schritt 4 von 5 · Erinnern',
      text: sentence
        ? `Lies deinen Satz: ${quote(sentence)} Erinnere dich, warum du das tust.`
        : 'Erinnere dich, warum du das tust: an dein Ziel, deine Beziehung, dein Studium, dein Leben.',
    };
  }
  return {
    index: 4,
    label: 'Schritt 5 von 5 · Handeln',
    text: 'Wähle eine 10-Minuten-Aktion. Mach sie jetzt.',
  };
}

function stopUrgeInterval() {
  if (urgeState.intervalId) {
    window.clearInterval(urgeState.intervalId);
    urgeState.intervalId = null;
  }
}

function paintUrgeSteps(activeIndex, allDone = false) {
  const steps = $all('#urgeSteps span');
  steps.forEach((step, index) => {
    step.classList.toggle('is-active', !allDone && index === activeIndex);
    step.classList.toggle('is-done', allDone || index < activeIndex);
  });
}

function updateUrgeUI() {
  const timeElement = $('#urgeTime');
  const ring = $('#urgeRing');
  const prompt = $('#urgePrompt');
  const stepLabel = $('#urgeStepLabel');
  const startButton = $('#urgeStart');
  const resetButton = $('#urgeReset');
  const card = $('.urge-card');

  if (!timeElement || !ring || !prompt || !stepLabel || !startButton || !resetButton) return;

  const captureLink = $('#urgeCaptureOpen');
  if (captureLink) captureLink.hidden = !urgeState.captureAvailable;

  const clampedElapsed = Math.max(0, Math.min(URGE_TOTAL_SECONDS, urgeState.elapsed));
  const remaining = Math.max(0, URGE_TOTAL_SECONDS - clampedElapsed);
  const displaySeconds = Math.ceil(remaining - 0.0001);
  const minutes = Math.floor(Math.max(0, displaySeconds) / 60);
  const seconds = Math.max(0, displaySeconds) % 60;

  timeElement.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
  ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (clampedElapsed / URGE_TOTAL_SECONDS));

  if (urgeState.completed) {
    prompt.textContent = 'Welle vorbei. Du hast 90 Sekunden gewonnen. Entscheide den nächsten Schritt.';
    stepLabel.textContent = 'Geschafft';
    startButton.textContent = 'Noch 90 Sekunden';
    resetButton.disabled = false;
    card?.classList.add('is-complete');
    paintUrgeSteps(4, true);
    return;
  }

  card?.classList.remove('is-complete');

  if (!urgeState.started) {
    prompt.textContent = 'Starte, wenn der Drang stärker wird als dein Vorsatz.';
    stepLabel.textContent = 'Bereit';
    startButton.textContent = '90 Sekunden starten';
    resetButton.disabled = true;
    paintUrgeSteps(0);
    return;
  }

  const step = getUrgeStep(clampedElapsed);
  prompt.textContent = step.text;
  stepLabel.textContent = urgeState.running ? step.label : 'Pausiert';
  startButton.textContent = urgeState.running ? 'Pause' : 'Weiter';
  resetButton.disabled = false;
  paintUrgeSteps(step.index);
}

function urgeTick() {
  const elapsed = (Date.now() - urgeState.startedAt) / 1000;
  if (elapsed >= URGE_TOTAL_SECONDS) {
    urgeState.elapsed = URGE_TOTAL_SECONDS;
    urgeState.running = false;
    urgeState.completed = true;
    stopUrgeInterval();
    updateUrgeUI();
    notifyUrgeComplete();
    return;
  }
  urgeState.elapsed = elapsed;
  updateUrgeUI();
}

function startOrPauseUrge() {
  if (urgeState.completed) {
    resetUrgeState();
  }

  if (urgeState.running) {
    urgeState.elapsed = Math.min(URGE_TOTAL_SECONDS, (Date.now() - urgeState.startedAt) / 1000);
    urgeState.running = false;
    stopUrgeInterval();
    updateUrgeUI();
    return;
  }

  if (state.appearance.timerFeedback) ensureAudioContext();
  urgeState.started = true;
  urgeState.running = true;
  urgeState.captureAvailable = true;
  urgeState.startedAt = Date.now() - urgeState.elapsed * 1000;
  stopUrgeInterval();
  urgeState.intervalId = window.setInterval(urgeTick, 200);
  updateUrgeUI();
}

function resetUrgeState() {
  stopUrgeInterval();
  urgeState.started = false;
  urgeState.running = false;
  urgeState.completed = false;
  urgeState.elapsed = 0;
  urgeState.startedAt = 0;
  $all('.quick-chip').forEach((chip) => chip.classList.remove('is-picked'));
  const quickStatus = $('#quickStatus');
  if (quickStatus) quickStatus.textContent = '';
  const capture = $('#urgeCapture');
  if (capture) capture.hidden = true;
  updateUrgeUI();
}

function ensureAudioContext() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  } catch {
    return null;
  }
}

function playGentleChime() {
  const context = ensureAudioContext();
  if (!context) return;
  try {
    const now = context.currentTime;
    [523.25, 659.25].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const start = now + index * 0.22;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.5);
    });
  } catch {
    /* Audio ist optional. */
  }
}

function notifyUrgeComplete() {
  if (!state.appearance.timerFeedback) return;
  if (!shouldReduceMotion() && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([120, 60, 120]);
    } catch {
      /* Vibration ist optional. */
    }
  }
  playGentleChime();
}

function updateUrgeCaptureSliderUI() {
  const input = $('#urgeCaptureStrength');
  const output = $('#urgeCaptureStrengthValue');
  if (!input) return;
  const value = Number(input.value);
  if (output) output.textContent = `${value} / 10`;
  input.style.setProperty('--pct', `${Math.max(0, Math.min(100, value * 10))}%`);
}

function openUrgeCapture() {
  const panel = $('#urgeCapture');
  if (!panel) return;
  const strength = $('#urgeCaptureStrength');
  const trigger = $('#urgeCaptureTrigger');
  const helped = $('#urgeCaptureHelped');
  if (strength) strength.value = '5';
  updateUrgeCaptureSliderUI();
  if (trigger) trigger.value = '';
  if (helped) {
    const picked = $('.quick-chip.is-picked');
    helped.value = picked ? picked.dataset.action : (urgeState.completed ? '90 Sekunden geatmet' : '');
  }
  panel.hidden = false;
  trigger?.focus();
}

function closeUrgeCapture() {
  const panel = $('#urgeCapture');
  if (panel) panel.hidden = true;
}

function initUrgeCapture() {
  $('#urgeCaptureOpen')?.addEventListener('click', openUrgeCapture);
  $('#urgeCaptureClose')?.addEventListener('click', closeUrgeCapture);
  const strength = $('#urgeCaptureStrength');
  strength?.addEventListener('input', updateUrgeCaptureSliderUI);
  updateUrgeCaptureSliderUI();

  $('#urgeCaptureSave')?.addEventListener('click', () => {
    const trigger = ($('#urgeCaptureTrigger')?.value || '').trim().slice(0, 220);
    const helped = ($('#urgeCaptureHelped')?.value || '').trim().slice(0, 220);
    if (!trigger && !helped) {
      showToast('Beschreibe kurz den Auslöser oder was geholfen hat.');
      $('#urgeCaptureTrigger')?.focus();
      return;
    }
    const strengthRaw = Math.round(Number(strength?.value));
    const entry = {
      id: Date.now(),
      time: nowLocalDateTimeValue(),
      strength: Math.max(0, Math.min(10, Number.isFinite(strengthRaw) ? strengthRaw : 5)),
      trigger,
      helped,
    };
    state.urges = normalizeUrges([entry, ...state.urges]);
    saveJSON(STORAGE_KEYS.urges, state.urges);
    renderUrgeLogHistory();
    renderHelpAnalysis();
    closeUrgeCapture();
    showToast('Im Drang-Protokoll gespeichert. Kein Rückfall – nur ein Datenpunkt.');
  });
}

function initUrge() {
  updateUrgeUI();
  initUrgeCapture();

  $('#urgeStart')?.addEventListener('click', startOrPauseUrge);
  $('#urgeReset')?.addEventListener('click', resetUrgeState);

  $('#quickActions')?.addEventListener('click', (event) => {
    const chip = event.target.closest('.quick-chip');
    if (!chip) return;
    $all('.quick-chip').forEach((item) => item.classList.remove('is-picked'));
    chip.classList.add('is-picked');
    const status = $('#quickStatus');
    if (status) {
      status.textContent = `Gute Wahl: ${chip.dataset.action}. Mach es jetzt – 10 Minuten reichen. Danach entscheidest du neu.`;
    }
  });
}

/* --------------------------------------------------------------------------
   Editor für plan.md
   -------------------------------------------------------------------------- */

function updateEditorMeta() {
  const textarea = $('#editorText');
  const meta = $('#editorMeta');
  if (!textarea || !meta) return;
  const chars = textarea.value.length;
  const lines = textarea.value ? textarea.value.split(/\r?\n/).length : 0;
  meta.textContent = `${chars.toLocaleString('de-DE')} Zeichen · ${lines.toLocaleString('de-DE')} Zeilen`;
}

function getEditorDraft() {
  try {
    return localStorage.getItem(STORAGE_KEYS.draft);
  } catch {
    return null;
  }
}

function storeEditorDraft() {
  const textarea = $('#editorText');
  if (!textarea) return;
  saveText(STORAGE_KEYS.draft, textarea.value);
}

function openEditor() {
  const overlay = $('#editorOverlay');
  const textarea = $('#editorText');
  if (!overlay || !textarea) return;

  lastFocusedElement = document.activeElement;
  const draft = getEditorDraft();
  textarea.value = draft !== null ? draft : state.plan;
  updateEditorMeta();
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  textarea.focus();
  textarea.setSelectionRange(0, 0);
  textarea.scrollTop = 0;
}

function closeEditor({ clearDraft = false } = {}) {
  const overlay = $('#editorOverlay');
  if (!overlay) return;
  overlay.hidden = true;
  document.body.style.overflow = '';
  if (clearDraft) removeKey(STORAGE_KEYS.draft);
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

function applyEditor() {
  const textarea = $('#editorText');
  if (!textarea) return;
  const nextPlan = textarea.value;
  if (!nextPlan.trim()) {
    showToast('Der Plan darf nicht leer sein.');
    return;
  }

  state.plan = nextPlan;
  saveText(STORAGE_KEYS.plan, nextPlan);
  removeKey(STORAGE_KEYS.draft);
  renderAll();
  closeEditor({ clearDraft: false });
  showToast('Plan übernommen und lokal gespeichert.');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadMarkdown(text, filename = 'plan.md') {
  downloadFile(text, filename, 'text/markdown;charset=utf-8');
}

async function saveEditorToFile() {
  const textarea = $('#editorText');
  if (!textarea) return;
  const text = textarea.value;

  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: 'plan.md',
        types: [{ description: 'Markdown-Datei', accept: { 'text/markdown': ['.md'] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(text);
      await writable.close();
      showToast('plan.md wurde in die gewählte Datei gespeichert.');
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }

  downloadMarkdown(text);
  showToast('Direktes Speichern ist hier nicht verfügbar – plan.md wird heruntergeladen.');
}

function resetPlanToOriginal() {
  if (!state.originalPlan) {
    showToast('Die Originaldatei konnte nicht geladen werden.');
    return;
  }
  if (!window.confirm('Original aus plan.md wiederherstellen? Deine Bearbeitungen im Browser gehen verloren.')) return;

  state.plan = state.originalPlan;
  removeKey(STORAGE_KEYS.plan);
  removeKey(STORAGE_KEYS.draft);
  const textarea = $('#editorText');
  if (textarea) textarea.value = state.originalPlan;
  renderAll();
  closeEditor({ clearDraft: false });
  showToast('Original aus plan.md wiederhergestellt.');
}

function initEditor() {
  const overlay = $('#editorOverlay');
  const textarea = $('#editorText');
  const importInput = $('#importPlanInput');
  if (!overlay || !textarea) return;

  ['#openEditorSidebar', '#openEditorTop', '#openEditorFooter'].forEach((selector) => {
    $(selector)?.addEventListener('click', openEditor);
  });

  $('#closeEditor')?.addEventListener('click', () => closeEditor({ clearDraft: true }));
  $('#cancelEditor')?.addEventListener('click', () => closeEditor({ clearDraft: true }));
  $('#applyEditor')?.addEventListener('click', applyEditor);
  $('#resetPlanBtn')?.addEventListener('click', resetPlanToOriginal);
  $('#downloadPlanBtn')?.addEventListener('click', () => {
    downloadMarkdown(textarea.value);
    showToast('plan.md wird heruntergeladen.');
  });
  $('#saveFileBtn')?.addEventListener('click', saveEditorToFile);

  textarea.addEventListener('input', () => {
    storeEditorDraft();
    updateEditorMeta();
  });

  overlay.addEventListener('mousedown', (event) => {
    if (event.target === overlay) closeEditor({ clearDraft: true });
  });

  document.addEventListener('keydown', (event) => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeEditor({ clearDraft: true });
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      applyEditor();
    }
  });

  $('#importPlanBtn')?.addEventListener('click', () => importInput?.click());
  importInput?.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      textarea.value = text;
      storeEditorDraft();
      updateEditorMeta();
      showToast('Datei geladen. Mit „Übernehmen“ anwenden.');
    } catch {
      showToast('Die Datei konnte nicht gelesen werden.');
    }
    importInput.value = '';
  });
}

/* --------------------------------------------------------------------------
   Plan laden
   -------------------------------------------------------------------------- */

function showPlanLoadError(error) {
  const message = error && error.message ? error.message : 'Unbekannter Fehler';
  const targets = ['#md-overview', '#md-understand', '#md-plan', '#md-sofort', '#md-tools', '#md-sources'];
  targets.forEach((selector) => {
    const element = $(selector);
    if (!element) return;
    element.innerHTML = `
      <div class="error-state">
        <strong>plan.md konnte nicht geladen werden.</strong>
        Die Oberfläche braucht einen lokalen Server, damit sie <code>plan.md</code> lesen darf.
        Starte im Projektordner <code>npm start</code> und öffne <code>http://127.0.0.1:4173</code>.
        <br><br>Technischer Hinweis: <code></code>
      </div>`;
    const code = element.querySelector('.error-state code:last-child');
    if (code) code.textContent = message;
  });
  const phaseNav = $('#phaseNav');
  if (phaseNav) phaseNav.innerHTML = '';
}

async function loadPlan() {
  let override = null;
  try {
    override = localStorage.getItem(STORAGE_KEYS.plan);
  } catch {
    override = null;
  }

  try {
    const response = await fetch('plan.md', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    state.originalPlan = await response.text();
    state.plan = override && override.trim() ? override : state.originalPlan;
    renderAll();
  } catch (error) {
    if (override && override.trim()) {
      state.originalPlan = '';
      state.plan = override;
      renderAll();
      showToast('plan.md nicht erreichbar – lokale Version wird angezeigt.');
    } else {
      showPlanLoadError(error);
    }
  }
}

/* --------------------------------------------------------------------------
   Globale Ereignisse & Start
   -------------------------------------------------------------------------- */

function initGlobalEvents() {
  document.addEventListener('click', (event) => {
    const taskButton = event.target.closest('.task-check');
    if (taskButton) {
      toggleTask(taskButton);
    }
  });

  $('#resetTasks')?.addEventListener('click', resetTasks);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSidebar();
  });
}

function compareVersions(a, b) {
  const parse = (value) => String(value || '').replace(/^v/i, '').split(/[.-]/).map((part) => parseInt(part, 10) || 0);
  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const diff = (left[index] || 0) - (right[index] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

function isNativePlatform() {
  try {
    return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  } catch {
    return false;
  }
}

function getNativeUpdater() {
  try {
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AuswegUpdater;
    return plugin && typeof plugin.installApk === 'function' ? plugin : null;
  } catch {
    return null;
  }
}

function updateBannerActionLabel() {
  if (updateBannerMode !== 'release' || !isNativePlatform()) return 'Neu laden';
  return getNativeUpdater() && updateBannerApkUrl ? 'Jetzt aktualisieren' : 'Release öffnen';
}

function showUpdateBanner({ mode = 'reload', version = '', url = '', apkUrl = '', text = '' } = {}) {
  const banner = $('#updateBanner');
  if (!banner) return;
  updateBannerMode = mode;
  updateBannerUrl = url;
  updateBannerApkUrl = apkUrl;
  updateBannerBusy = false;
  updateBannerKey = mode === 'release' ? `release:${version}` : 'sw';
  try {
    if (sessionStorage.getItem('ausweg.updateDismissed') === updateBannerKey) return;
  } catch {
    /* sessionStorage kann blockiert sein. */
  }
  const textElement = $('#updateBannerText');
  const action = $('#updateBannerAction');
  const link = $('#updateBannerLink');
  if (textElement) textElement.textContent = text || (mode === 'release' ? `Neue Version verfügbar: v${version}.` : 'Eine neue Version ist bereit.');
  if (action) {
    action.disabled = false;
    action.textContent = updateBannerActionLabel();
  }
  if (link) {
    if (mode === 'release' && url) {
      link.href = url;
      link.hidden = false;
    } else {
      link.hidden = true;
    }
  }
  banner.hidden = false;
}

function closeUpdateBanner() {
  const banner = $('#updateBanner');
  if (banner) banner.hidden = true;
  try {
    if (updateBannerKey) sessionStorage.setItem('ausweg.updateDismissed', updateBannerKey);
  } catch {
    /* ignorieren */
  }
}

function initUpdateBanner() {
  $('#updateBannerAction')?.addEventListener('click', async () => {
    if (updateBannerMode !== 'release' || !isNativePlatform()) {
      window.location.reload();
      return;
    }
    const updater = getNativeUpdater();
    const action = $('#updateBannerAction');
    const textElement = $('#updateBannerText');
    if (!updater || !updateBannerApkUrl) {
      if (updateBannerUrl) window.open(updateBannerUrl, '_blank', 'noopener');
      return;
    }
    if (updateBannerBusy) return;
    updateBannerBusy = true;
    if (action) {
      action.disabled = true;
      action.textContent = 'Wird geladen …';
    }
    if (textElement) textElement.textContent = 'Update wird heruntergeladen. Bitte warte einen Moment …';
    try {
      const result = await updater.installApk({ url: updateBannerApkUrl });
      const status = result && result.status;
      if (status === 'installer') {
        if (textElement) textElement.textContent = 'Installationsdialog geöffnet. Tippe dort auf „Installieren“. Deine Daten bleiben erhalten.';
      } else if (status === 'permission') {
        if (textElement) textElement.textContent = 'Erlaube AUSWEG in den Android-Einstellungen die Installation unbekannter Apps. Tippe danach erneut auf „Jetzt aktualisieren“.';
      } else {
        if (textElement) textElement.textContent = 'Update konnte nicht gestartet werden. Öffne die Release-Seite.';
      }
    } catch (error) {
      const detail = error && typeof error.message === 'string' && error.message ? `: ${error.message}` : '';
      if (textElement) textElement.textContent = `Update konnte nicht geladen werden${detail} Öffne die Release-Seite.`;
    } finally {
      updateBannerBusy = false;
      if (action) {
        action.disabled = false;
        action.textContent = updateBannerActionLabel();
      }
    }
  });
  $('#updateBannerClose')?.addEventListener('click', closeUpdateBanner);
}

async function checkForGitHubRelease() {
  if (!UPDATE_REPO || !navigator.onLine) return;
  try {
    if (localStorage.getItem('ausweg.updateCheck.v1') === todayISO()) return;
  } catch {
    /* ignorieren */
  }
  try {
    const response = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return;
    const release = await response.json();
    try {
      localStorage.setItem('ausweg.updateCheck.v1', todayISO());
    } catch {
      /* ignorieren */
    }
    if (!release || release.draft) return;
    const tag = String(release.tag_name || '').replace(/^v/i, '');
    if (!tag) return;
    if (compareVersions(tag, APP_VERSION) > 0) {
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const apkAsset =
        assets.find((asset) => asset && asset.name === `ausweg-v${tag}.apk` && typeof asset.browser_download_url === 'string') ||
        assets.find((asset) => asset && typeof asset.name === 'string' && /\.apk$/i.test(asset.name) && typeof asset.browser_download_url === 'string');
      showUpdateBanner({
        mode: 'release',
        version: tag,
        url: release.html_url || `https://github.com/${UPDATE_REPO}/releases/latest`,
        apkUrl: apkAsset ? apkAsset.browser_download_url : '',
        text: `Neue Version verfügbar: v${tag}.`,
      });
    }
  } catch {
    /* Offline oder GitHub nicht erreichbar. */
  }
}

function initServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const register = async () => {
    try {
      const hadController = Boolean(navigator.serviceWorker.controller);
      const registration = await navigator.serviceWorker.register('./sw.js');
      const watchWorker = (worker) => {
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && hadController) {
            showUpdateBanner({ mode: 'reload', text: 'Eine neue Version ist bereit.' });
          }
        });
      };
      watchWorker(registration.installing);
      registration.addEventListener('updatefound', () => watchWorker(registration.installing));
      if (hadController) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          showUpdateBanner({ mode: 'reload', text: 'Eine neue Version ist bereit.' });
        });
      }
      window.setInterval(() => {
        registration.update().catch(() => {});
      }, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) registration.update().catch(() => {});
      });
    } catch {
      /* Service Worker sind optional. */
    }
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

async function init() {
  initGlobalEvents();
  initAppearance();
  initAppLock();
  initTikTokGuard();
  initNavigation();
  initProfile();
  initIfThen();
  initEmergency();
  initDaily();
  initWeekly();
  initRelapse();
  initReminder();
  initLocalReminders();
  initUrgeLog();
  initWins();
  initBackup();
  initTodayFocus();
  initMilestone();
  initUrge();
  renderHelpAnalysis();
  initUpdateBanner();
  initEditor();
  initServiceWorker();

  await loadPlan();

  setView(getViewFromHash(), { history: false, scroll: false });
  initShortcuts();
  showStoredNotice();
  checkForGitHubRelease();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
