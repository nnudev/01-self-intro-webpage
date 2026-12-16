const USERNAME = "nnudev";

const ERROR_MESSAGES = {
  403: '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  404: 'GitHub 사용자를 찾을 수 없습니다.',
  429: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  server: '서버에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  default: '프로젝트를 불러올 수 없습니다.',
};

const getErrorMessage = (status) =>
 ERROR_MESSAGES[status] ?? (status >= 500 ? ERROR_MESSAGES.server : ERROR_MESSAGES.default);
 
const state = { status: 'loading', repos: [], errorMessage: '' };
const contentElement = document.querySelector('#projects-content');

const setState = (patch) => {
  Object.assign(state, patch);
  render(); // status에 따라 로딩/카드/에러/빈 상태 중 하나만 그림
};
 
// repo 설명은 외부 데이터, HTML로 해석되지 않게 이스케이프
const escapeHTML = (str = '') => {
  const escapeChars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return str.replace(/[&<>"']/g, (match) => escapeChars[match]);
};

async function fetchRepos(username) {
  try {
    const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);
    if (!res.ok) {
      throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    }
    return await res.json();
  } catch (error) {
    throw Object.assign(error, { message: getErrorMessage(error.status) });
  }
}

async function loadRepos() {
  setState({ status: 'loading' });
  try {
    const repos = await fetchRepos(USERNAME);
    setState({ repos, status: repos.length ? 'success' : 'empty' });
  } catch (error) {
    // 네트워크 단절 등 status가 없는 에러는 기본 메시지 사용
    setState({ status: 'error', errorMessage: error.status ? error.message : ERROR_MESSAGES.default });
  }
}

const renderCard = ({ name, description, stargazers_count, language, html_url }) => `
  <article class="card">
    <h3><a href="${html_url}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a></h3>
    <p>${escapeHTML(description || '설명이 없습니다.')}</p>
    <p class="meta">${escapeHTML(language ?? '-')} | ⭐ ${stargazers_count}</p>
  </article>
`;

function render() {
  const { status, repos, errorMessage } = state;

  if (status === 'loading') {
    contentElement.innerHTML = `<p class="state-msg">로딩 중...</p>`;
  } else if (status === 'error') {
    contentElement.innerHTML = `
      <p class="state-msg">${errorMessage}</p>
      <button id="retry-btn" type="button">다시 시도</button>`;
  } else if (status === 'empty') {
    contentElement.innerHTML = `<p class="state-msg">표시할 프로젝트가 없습니다.</p>`;
  } else {
    contentElement.innerHTML = `<div class="projects">${repos.map(renderCard).join('')}</div>`;
  }
}

// 버튼은 render할 때마다 새로 만들어지니 부모에 이벤트를 건다 (이벤트 위임)
contentElement.addEventListener('click', (e) => {
  if (e.target.closest('#retry-btn')) loadRepos();
});

loadRepos();