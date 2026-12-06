(() => {
  // English titles match the on-disk filenames, including spaces and capitalization.
  const tracks = [
    { en: 'Night Desk', zh: '夜读' },
    { en: 'Drypoint', zh: '干刻' },
    { en: 'Filament', zh: '灯丝' },
    { en: 'Waypoints', zh: '路点' },
    { en: 'Footfall', zh: '落步' },
  ];
  let trackIndex = 0;
  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = 0.55;

  // Insert the shared player before language.js collects the page's translations.
  const player = document.createElement('aside');
  player.className = 'music-player';
  player.setAttribute('aria-label', 'Background music');
  player.setAttribute('data-zh-label', '背景音乐');
  player.innerHTML = `
    <button class="music-toggle" type="button">
      <span class="music-disc" aria-hidden="true"></span>
    </button>
    <div class="music-track">
      <div class="music-heading">
        <span class="music-title" aria-live="polite" aria-atomic="true"></span>
        <button class="music-skip" type="button" data-step="-1" aria-label="Previous track" data-zh-label="上一首">‹</button>
        <button class="music-skip" type="button" data-step="1" aria-label="Next track" data-zh-label="下一首">›</button>
      </div>
      <input class="music-seek" type="range" min="0" max="1" value="0" step="1" disabled
             aria-label="Playback position" data-zh-label="播放进度">
      <span class="music-clock" aria-hidden="true">0:00</span>
      <span class="music-error" role="status" data-zh="加载失败，请重试" hidden>Unavailable · Try again</span>
    </div>`;
  document.querySelector('.site-footer').before(player);

  const toggle = player.querySelector('.music-toggle');
  const title = player.querySelector('.music-title');
  const seek = player.querySelector('.music-seek');
  const clock = player.querySelector('.music-clock');
  const error = player.querySelector('.music-error');

  function showPlaybackState() {
    const chinese = document.documentElement.lang === 'zh';
    const track = tracks[trackIndex];
    const name = chinese ? track.zh : track.en;
    const playing = !audio.paused && !audio.error;
    player.toggleAttribute('data-playing', playing);
    if (title.textContent !== name) title.textContent = name;
    const action = chinese ? (playing ? '暂停' : '播放') : (playing ? 'Pause' : 'Play');
    toggle.setAttribute('aria-label', chinese ? action + '《' + name + '》' : action + ' ' + name);
  }

  function timestamp(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }

  function updateProgress() {
    const duration = audio.duration;
    seek.disabled = !Number.isFinite(duration) || duration <= 0;
    const position = seek.disabled ? 0 : audio.currentTime;
    seek.max = seek.disabled ? 1 : Math.floor(duration);
    seek.value = Math.floor(position);
    clock.textContent = timestamp(position);
    seek.setAttribute('aria-valuetext', seek.disabled ? '0:00' : timestamp(position) + ' / ' + timestamp(duration));
    seek.style.setProperty('--played', (seek.disabled ? 0 : 100 * position / duration) + '%');
  }

  function setFailed(failed) {
    error.hidden = !failed;
    seek.hidden = failed;
    clock.hidden = failed;
  }

  async function playTrack() {
    const track = tracks[trackIndex];
    setFailed(false);
    if (!audio.hasAttribute('src') || audio.error) {
      audio.src = 'assets/m4a/' + encodeURIComponent(track.en) + '.m4a';
    }
    try {
      await audio.play();
    } catch (cause) {
      if (cause.name !== 'AbortError' && track === tracks[trackIndex]) {
        setFailed(true);
        showPlaybackState();
      }
    }
  }

  function changeTrack(step, play) {
    trackIndex = (trackIndex + step + tracks.length) % tracks.length;
    if (audio.hasAttribute('src')) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setFailed(false);
    updateProgress();
    showPlaybackState();
    if (play) playTrack();
  }

  toggle.addEventListener('click', () => {
    if (audio.paused || audio.error) playTrack();
    else audio.pause();
  });
  for (const button of player.querySelectorAll('.music-skip')) {
    button.addEventListener('click', () => changeTrack(Number(button.dataset.step), !audio.paused && !audio.error));
  }
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    updateProgress();
  });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('durationchange', updateProgress);
  audio.addEventListener('play', showPlaybackState);
  audio.addEventListener('pause', showPlaybackState);
  audio.addEventListener('ended', () => {
    if (audio.ended) changeTrack(1, true);
  });
  audio.addEventListener('error', () => {
    if (audio.error) {
      audio.pause();
      setFailed(true);
      showPlaybackState();
    }
  });
  document.addEventListener('site-language-change', showPlaybackState);
  window.addEventListener('pagehide', () => audio.pause());
  showPlaybackState();
})();
