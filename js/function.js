const USERNAME = 'nnudev';
const MAX_REPOS = 6;
const ERROR_STATUS = { LOADING: 'loading', ERROR: 'error', EMPTY: 'empty', SUCCESS: 'success' };

const ERROR_MESSAGES = {
  403: '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  404: 'GitHub 사용자를 찾을 수 없습니다.',
  429: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  server: '서버에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  default: '프로젝트를 불러올 수 없습니다.',
};

const ESCAPE_CHARS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const state = { status: ERROR_STATUS.LOADING, repos: [], errorMessage: '' };
const contentElement = document.querySelector('#projects-content');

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

// ---------- 이벤트 / 실행 ----------
// 버튼은 render할 때마다 새로 만들어지니 부모에 이벤트를 건다 (이벤트 위임)
contentElement.addEventListener('click', (e) => {
  if (e.target.closest('#retry-btn')) loadRepos();
});

loadRepos();