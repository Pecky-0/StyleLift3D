const groups = new Map();
const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const group = entry.target;
    const player = groups.get(group);
    if (entry.isIntersecting && !group.hidden) player.start();
    else player.pause();
  }
});
for (const group of document.querySelectorAll('.synced')) {
  const videos = [...group.querySelectorAll('video')];
  const master = videos[0];
  let revision = 0;
  function pause() {
    revision++;
    videos.forEach(v => v.pause());
  }
  function position(t) {
    videos.forEach(v => { v.currentTime = t; });
  }
  async function start() {
    const token = ++revision;
    if (master.ended) position(0);
    try {
      await Promise.all(videos.map(v => v.play()));
    } catch { if (token === revision) pause(); }
  }
  groups.set(group, {pause, position, start});
  visibility.observe(group);
  master.ontimeupdate = () => {
    if (!master.paused) for (const v of videos.slice(1)) {
      if (Math.abs(v.currentTime-master.currentTime) > .12) v.currentTime = master.currentTime;
    }
  };
  master.onended = pause;
}
for (const button of document.querySelectorAll('[data-scene]')) {
  button.onclick = () => {
    for (const tab of document.querySelectorAll('[data-scene]')) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      const selected = tab === button;
      if (!panel.hidden && !selected) groups.get(panel).pause();
      panel.hidden = !selected;
      tab.setAttribute('aria-pressed', String(selected));
      if (selected) groups.get(panel).position(0);
    }
  };
}
for (const slider of document.querySelectorAll('.wipe-control')) {
  slider.addEventListener('input', () => {
    slider.closest('.wipe').style.setProperty('--split', slider.value + '%');
  });
}

const comparisonButtons = document.querySelectorAll('[data-comparison]');
for (const button of comparisonButtons) {
  button.addEventListener('click', () => {
    for (const option of comparisonButtons) {
      const panel = document.getElementById(option.getAttribute('aria-controls'));
      const selected = option === button;
      if (!selected && !panel.hidden) groups.get(panel).pause();
      panel.hidden = !selected;
      document.getElementById(panel.id.replace('compare-', 'ref-')).hidden = !selected;
      option.setAttribute('aria-pressed', String(selected));
    }
  });
}

const plugScenes = [...document.querySelectorAll('[data-plug-scene]')];
const plugStyles = [...document.querySelectorAll('[data-plug-style]')];
let plugScene = 'sofa';
let plugStyle = '20';
function showPlugSelection() {
  const key = plugScene + '-' + plugStyle;
  for (const panel of document.querySelectorAll('[data-plug-panel]')) {
    if (!panel.hidden && panel.dataset.plugPanel !== key) groups.get(panel).pause();
    panel.hidden = panel.dataset.plugPanel !== key;
  }
  for (const button of plugScenes) button.setAttribute('aria-pressed', String(button.dataset.plugScene === plugScene));
  for (const button of plugStyles) {
    button.setAttribute('aria-pressed', String(button.dataset.plugStyle === plugStyle));
  }
}
for (const button of plugScenes) button.onclick = () => {
  plugScene = button.dataset.plugScene;
  showPlugSelection();
};
for (const button of plugStyles) button.onclick = () => {
  plugStyle = button.dataset.plugStyle;
  showPlugSelection();
};

showPlugSelection();
