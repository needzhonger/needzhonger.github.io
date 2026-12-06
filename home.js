const filterGroup = document.querySelector('.filters');
const filterButtons = filterGroup.querySelectorAll('button');
const projects = document.querySelectorAll('[data-topic]');
const status = document.querySelector('#filter-status');

function announceProjectCount() {
  const count = Array.from(projects).filter(project => !project.hidden).length;
  status.textContent = document.documentElement.lang === 'zh'
    ? `显示 ${count} 个项目。`
    : `Showing ${count} ${count === 1 ? 'project' : 'projects'}.`;
}

filterGroup.hidden = false;
filterGroup.addEventListener('click', event => {
  const selected = event.target.closest('[data-filter]');
  if (!selected) return;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  for (const project of projects) {
    project.hidden = selected.dataset.filter !== 'all' && project.dataset.topic !== selected.dataset.filter;
  }
  announceProjectCount();
});
document.addEventListener('site-language-change', () => {
  if (status.textContent) announceProjectCount();
});

function highlightLocation() {
  const section = ['#interests', '#projects', '#about'].includes(location.hash) ? location.hash : '#top';
  const destination = section === '#about' ? 'about.html' : section;
  for (const link of document.querySelectorAll('.primary-nav a')) {
    if (link.getAttribute('href') === destination) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', highlightLocation);
highlightLocation();
