const filterGroup = document.querySelector('.filters');
const filterButtons = filterGroup.querySelectorAll('button');
const projects = document.querySelectorAll('[data-topic]');
const status = document.querySelector('#filter-status');

filterGroup.hidden = false;
filterGroup.addEventListener('click', event => {
  const selected = event.target.closest('[data-filter]');
  if (!selected) return;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  let visible = 0;
  for (const project of projects) {
    project.hidden = selected.dataset.filter !== 'all' && project.dataset.topic !== selected.dataset.filter;
    if (!project.hidden) visible++;
  }
  status.textContent = `显示 ${visible} 个项目。`;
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
