// ---------- 상수 / 설정 ----------
const USERNAME = 'nnudev';
const MAX_REPOS = 6;
const NAV_SCROLL_OFFSET = 60; // nav에 scrolled 클래스가 붙는 스크롤 위치(px)
const SCROLL_TOP_OFFSET = 300; // scroll-top 버튼이 나타나는 스크롤 위치(px)
const THEME_STORAGE_KEY = 'theme';
const THEMES = { LIGHT: 'light', DARK: 'dark' };

const ERROR_STATUS = { LOADING: 'loading', ERROR: 'error', EMPTY: 'empty', SUCCESS: 'success' };
const ERROR_MESSAGES = {
  403: '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  404: 'GitHub 사용자를 찾을 수 없습니다.',
  429: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  server: '서버에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  default: '프로젝트를 불러올 수 없습니다.',
};
const ESCAPE_CHARS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_SUCCESS_MESSAGE = '문의 내용이 제출되었습니다. 감사합니다!';
const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const EMAILJS = {
  service_id: 'service_eru8vql',
  template_id: 'template_8m2xv8t',
  public_key: 'v1Bd0DQReCtKAZbcz',
};
const FORM_STATUS = { IDLE: 'idle', SENDING: 'sending', SUCCESS: 'success', ERROR: 'error' };
const FORM_STATUS_MESSAGES = {
  [FORM_STATUS.SUCCESS]: '문의가 전송되었습니다. 감사합니다!',
  [FORM_STATUS.ERROR]: '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
};
const REVEAL_THRESHOLD = 0.2; // 화면에 20% 이상 보이면 reveal

// ---------- DOM 선택 ----------
const navElement = document.querySelector('nav');
const navLinks = document.querySelectorAll('nav a');
const hamburgerButton = document.querySelector('#hamburger');
const scrollTopButton = document.querySelector('#scroll-top');
const contentElement = document.querySelector('#projects-content');
const themeToggleButton = document.querySelector('#theme-toggle');
const contactForm = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');
const revealTargets = document.querySelectorAll('.reveal');

// ---------- 상태 ----------
const state = { status: ERROR_STATUS.LOADING, repos: [], errorMessage: '' };
const formState = { 
  errors: {name: '', email: '', message: '' },
  hasSubmitted: false, // 제출을 한 번 시도한 뒤부터 입력 중 실시간 검증
  status: FORM_STATUS.IDLE,
};

// ---------- 순수 헬퍼 ----------
// status가 없는 에러(네트워크 단절 등)는 default 메시지로 처리
const getErrorMessage = (status) =>
  ERROR_MESSAGES[status] ?? (status >= 500 ? ERROR_MESSAGES.server : ERROR_MESSAGES.default);

// 외부 데이터는 HTML로 해석되지 않게 이스케이프
const escapeHTML = (str) =>
  String(str ?? '').replace(/[&<>"']/g, (char) => ESCAPE_CHARS[char]);

const renderCard = ({ name, description, stargazers_count, language, html_url }) => `
  <article class="card">
    <h3><a href="${escapeHTML(html_url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a></h3>
    <p>${escapeHTML(description ?? '설명이 없습니다.')}</p>
    <p class="meta">${escapeHTML(language ?? '-')} | ⭐ ${stargazers_count}</p>
  </article>
`;

// 에러가 없으면 빈 문자열 반환
const VALIDATORS = {
  name: (value) => value.trim() ? '' : '이름을 입력해 주세요.',
  email: (value) => {
    if (!value.trim()) return '이메일을 입력해 주세요.';
    return EMAIL_PATTERN.test(value) ? '' : '유효한 이메일 주소를 입력해 주세요.';
  },
  message: (value) => value.trim() ? '' : '메시지를 입력해 주세요.',
};

const FORM_FIELDS = Object.keys(VALIDATORS);

// ---------- 상태 → 화면 ----------
const views = {
  [ERROR_STATUS.LOADING]: () => `<p class="state-msg">로딩 중...</p>`,
  [ERROR_STATUS.SUCCESS]: ({ repos }) => `<div class="projects">${repos.map(renderCard).join('')}</div>`,
  [ERROR_STATUS.ERROR]: ({ errorMessage }) => `
    <p class="state-msg">${errorMessage}</p>
    <button id="retry-btn" type="button">다시 시도</button>`,
  [ERROR_STATUS.EMPTY]: () => `<p class="state-msg">표시할 프로젝트가 없습니다.</p>`,
};

function render() {
  contentElement.innerHTML = views[state.status](state);
}

function setState(patch) {
  Object.assign(state, patch);
  render();
}

// ---------- 데이터 ----------
async function fetchRepos(username) {
  const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`);
  if (!res.ok) {
    throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  }
  const repos = await res.json();
  return repos.filter(({ fork }) => !fork).slice(0, MAX_REPOS); // fork된 repo는 제외
}

async function loadRepos() {
  setState({ status: ERROR_STATUS.LOADING });
  try {
    const repos = await fetchRepos(USERNAME);
    setState({ repos, status: repos.length ? ERROR_STATUS.SUCCESS : ERROR_STATUS.EMPTY });
  } catch (error) {
    setState({ status: ERROR_STATUS.ERROR, errorMessage: getErrorMessage(error.status) });
  }
}

// ---------- Projects: 이벤트 ----------
// 버튼은 render할 때마다 새로 만들어지니 부모에 이벤트를 건다 (이벤트 위임)
contentElement.addEventListener('click', (e) => {
  if (e.target.closest('#retry-btn')) loadRepos();
});

// ---------- 스크롤 (네비 배경 / 스크롤 탑) ----------
function handleScroll() {
  const y = window.scrollY;
  navElement.classList.toggle('scrolled', y > NAV_SCROLL_OFFSET);
  scrollTopButton.classList.toggle('visible', y > SCROLL_TOP_OFFSET);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth'});
}

window.addEventListener('scroll', handleScroll, { passive: true });
scrollTopButton.addEventListener('click', scrollToTop);

// ---------- 햄버거 메뉴 ----------
function setMenuOpen(isOpen) {
  navElement.classList.toggle('active', isOpen);
  hamburgerButton.setAttribute('aria-expanded', String(isOpen));
}

hamburgerButton.addEventListener('click', () => {
  setMenuOpen(!navElement.classList.contains('active'));
});

// 메뉴 링크를 누르면 모바일 메뉴를 닫는다
navLinks.forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));

// ---------- 스크롤 애니메이션 ----------
function revealOnScroll(entries, observer) {
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.add('revealed');
    observer.unobserve(target); // 한 번 나타나면 더 이상 관찰하지 않음
  });
}

const revealObserver = new IntersectionObserver(revealOnScroll, { threshold: REVEAL_THRESHOLD });
revealTargets.forEach((target) => revealObserver.observe(target));

// ---------- 다크 모드 ----------
// 저장된 값이 있으면 그 값을, 없으면 시스템 설정을 따른다
function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === THEMES.LIGHT || savedTheme === THEMES.DARK) return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT;
}

function applyTheme(theme) {
  const isDark = theme === THEMES.DARK;
  document.documentElement.dataset.theme = theme;
  themeToggleButton.textContent = isDark ? '☀️' : '🌙';
  themeToggleButton.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
}

themeToggleButton.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
  applyTheme(nextTheme);
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
});

// ---------- 문의 폼 ----------
const validateField = (field) => VALIDATORS[field](contactForm.elements[field].value.trim());

function renderForm() {
  const { errors, status } = formState;
  const isSending = status === FORM_STATUS.SENDING;

  FORM_FIELDS.forEach((field) => {
    document.querySelector(`#${field}-error`).textContent = errors[field];
    contactForm.elements[field].setAttribute('aria-invalid', String(Boolean(errors[field])));
  });

  submitButton.disabled = isSending;
  submitButton.textContent = isSending ? '보내는 중...' : '보내기';
  formStatus.textContent = FORM_STATUS_MESSAGES[status] ?? '';
  formStatus.dataset.state = status;
}

function setFormState(patch) {
  Object.assign(formState, patch);
  renderForm();
}

function handleFormInput({ target }) {
  const { name: field } = target;
  if (!FORM_FIELDS.includes(field) || formState.status === FORM_STATUS.SENDING) return;

  const errors = formState.hasSubmitted
    ? { ...formState.errors, [field]: validateField(field) }
    : formState.errors;
  setFormState({ errors, status: FORM_STATUS.IDLE });
}

async function sendForm() {
  const { name, email, message, _gotcha } = Object.fromEntries(new FormData(contactForm));
  if (_gotcha) return; // 봇이 채운 칸이면 보내지 않고 성공한 것처럼 처리

  const res = await fetch(EMAILJS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS.serviceId,
      template_id: EMAILJS.templateId,
      user_id: EMAILJS.publicKey,
      template_params: { name, email, message },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

async function handleFormSubmit(e) {
  e.preventDefault();
  if (formState.status === FORM_STATUS.SENDING) return;

  const errors = Object.fromEntries(FORM_FIELDS.map((field) => [field, validateField(field)]));
  const firstInvalidField = FORM_FIELDS.find((field) => errors[field]);

  if (firstInvalidField) {
    setFormState({ errors, hasSubmitted: true, status: FORM_STATUS.IDLE });
    contactForm.elements[firstInvalidField].focus();
    return;
  }

  setFormState({ errors, status: FORM_STATUS.SENDING });
  try {
    await sendForm();
    contactForm.reset();
    setFormState({ hasSubmitted: false, status: FORM_STATUS.SUCCESS });
  } catch {
    setFormState({ status: FORM_STATUS.ERROR }); // 입력값은 남겨 두어 다시 보낼 수 있게 함
  }
}

// ---------- 초기 실행 ----------
applyTheme(document.documentElement.dataset.theme); // head에서 정한 테마에 맞춰 버튼 모양만 반영
handleScroll(); // 새로고침 시 스크롤 위치에 따라 nav/scroll-top 상태를 맞춤
loadRepos();