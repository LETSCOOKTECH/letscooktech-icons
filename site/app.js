const $ = id => document.getElementById(id);
const grid = $('grid');
const dialog = $('detail');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const pageSize = 36;
const providers = { google: 'Google Material Symbols', motion: 'Pqoqubbw Icons', lottie: 'useAnimations' };
const instances = new Map();
let catalog;
let player;
let react;
let page = 0;
let selected;

async function fetchAsset(path, format) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Asset returned ${response.status}`);
  return response[format]();
}

function clear(container) {
  for (const [node, dispose] of instances) {
    if (container.contains(node)) {
      dispose();
      instances.delete(node);
    }
  }
  container.replaceChildren();
}

function loadPlayer() {
  player ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = './assets/lottie.min.js';
    script.onload = () => resolve(window.lottie);
    script.onerror = () => {
      player = undefined;
      script.remove();
      reject(new Error('Lottie player unavailable'));
    };
    document.head.append(script);
  });
  return player;
}

async function paint(target, icon, trigger) {
  let node;
  try {
    if (icon.source === 'google') {
      const image = new Image();
      image.src = `/svg/${icon.style}/${icon.name}.svg#still`;
      image.width = image.height = target.id === 'preview' ? 88 : 30;
      image.alt = '';
      image.decoding = 'async';
      image.loading = target.id === 'preview' ? 'eager' : 'lazy';
      image.className = 'vector';
      target.append(image);
      if (trigger === $('replay') && !motionPreference.matches) target.classList.add('playing');
      return;
    }

    node = document.createElement('span');
    target.append(node);
    const signal = new AbortController();
    instances.set(node, () => signal.abort());
    if (icon.source === 'lottie') {
      node.classList.add('lottie-art');
      const [lottie, animationData] = await Promise.all([
        loadPlayer(), fetchAsset(`./lottie/${icon.name}.json`, 'json'),
      ]);
      if (signal.signal.aborted) return;
      const animation = lottie.loadAnimation({ container: node, renderer: 'svg', autoplay: false, loop: false, animationData });
      const play = () => {
        if (!motionPreference.matches) animation.goToAndPlay(0, true);
      };
      animation.addEventListener('DOMLoaded', () => {
        animation.goToAndStop(0, true);
        if (trigger === $('replay')) play();
      });
      trigger.addEventListener('pointerenter', play, { signal: signal.signal });
      trigger.addEventListener('focus', play, { signal: signal.signal });
      instances.set(node, () => { signal.abort(); animation.destroy(); });
      return;
    }

    react ??= import('./motion.js');
    const { createElement, createRoot, icons } = await react;
    if (signal.signal.aborted) return;
    const root = createRoot(node);
    let handle;
    let stopTimer;
    const stop = () => {
      clearTimeout(stopTimer);
      handle?.stopAnimation?.();
    };
    const play = () => {
      if (!handle || motionPreference.matches) return;
      clearTimeout(stopTimer);
      handle.startAnimation?.();
      stopTimer = setTimeout(stop, 2400);
    };
    root.render(createElement(icons[icon.name], {
      size: target.id === 'preview' ? 76 : 30,
      ref: value => {
        handle = value;
        if (value && trigger === $('replay')) play();
      },
    }));
    trigger.addEventListener('pointerenter', play, { signal: signal.signal });
    trigger.addEventListener('focus', play, { signal: signal.signal });
    if (trigger !== $('replay')) {
      trigger.addEventListener('pointerleave', stop, { signal: signal.signal });
      trigger.addEventListener('blur', stop, { signal: signal.signal });
    }
    instances.set(node, () => {
      signal.abort();
      clearTimeout(stopTimer);
      root.unmount();
    });
  } catch {
    if (node?.parentNode === target) {
      instances.get(node)?.();
      instances.delete(node);
      target.textContent = '—';
    }
  }
}

function render() {
  if (!catalog) return;
  clear(grid);
  const source = $('collection').value;
  const style = $('style').value;
  $('style-control').hidden = source !== 'google';
  const term = $('search').value.trim().toLowerCase().replace(/[ _-]+/g, '');
  const names = source === 'google' ? catalog.google[style] : catalog[source];
  const matches = names.filter(name => name.toLowerCase().replace(/[_-]/g, '').includes(term));
  const pages = Math.ceil(matches.length / pageSize);
  $('summary').textContent = matches.length ? `${matches.length.toLocaleString()} icons` : 'No icons match your search.';
  $('pagination').hidden = pages <= 1;
  $('page').textContent = `Page ${page + 1} of ${pages}`;
  $('previous').disabled = page === 0;
  $('next').disabled = page + 1 >= pages;
  for (const name of matches.slice(page * pageSize, (page + 1) * pageSize)) {
    const icon = { name, source, style };
    const item = document.createElement('li');
    const button = document.createElement('button');
    const artwork = document.createElement('span');
    const label = document.createElement('span');
    button.className = 'tile';
    artwork.className = 'artwork';
    artwork.setAttribute('aria-hidden', 'true');
    label.textContent = name;
    button.append(artwork, label);
    item.append(button);
    grid.append(item);
    paint(artwork, icon, button);
    button.addEventListener('click', () => open(icon, button));
  }
}

function replay() {
  const preview = $('preview');
  clear(preview);
  preview.className = 'preview';
  paint(preview, selected, $('replay'));
}

function open(icon, button) {
  selected = icon;
  button.focus({ preventScroll: true });
  $('icon-title').textContent = icon.name;
  $('icon-source').textContent = providers[icon.source] + (icon.source === 'google' ? ` · ${icon.style}` : '');
  $('feedback').textContent = '';
  const download = $('download');
  download.href = icon.source === 'google' ? `/svg/${icon.style}/${icon.name}.svg`
    : icon.source === 'motion' ? `./motion-source/${icon.name}.tsx` : `./lottie/${icon.name}.json`;
  download.download = '';
  download.textContent = icon.source === 'google' ? 'Download SVG' : icon.source === 'motion' ? 'Download TSX' : 'Download JSON';
  $('icon-page').href = `/icons/${icon.source}/${icon.name}/`;
  dialog.showModal();
  replay();
}

$('replay').addEventListener('click', replay);
$('copy').addEventListener('click', async () => {
  const icon = selected;
  try {
    await navigator.clipboard.writeText(icon.name);
    if (selected !== icon || !dialog.open) return;
    $('feedback').textContent = 'Icon name copied.';
  } catch {
    if (selected !== icon || !dialog.open) return;
    $('feedback').textContent = 'Clipboard unavailable. Select the icon name to copy it.';
  }
});
dialog.addEventListener('close', () => {
  clear($('preview'));
});
motionPreference.addEventListener('change', () => {
  render();
  if (dialog.open) replay();
});
for (const id of ['search', 'collection', 'style']) {
  $(id).addEventListener(id === 'search' ? 'input' : 'change', () => { page = 0; render(); });
}
for (const [id, step] of [['previous', -1], ['next', 1]]) {
  $(id).addEventListener('click', () => {
    page += step;
    render();
    grid.querySelector('button')?.focus();
  });
}

try {
  catalog = await fetchAsset('./catalog.json', 'json');
  const params = new URLSearchParams(location.search);
  const requested = params.get('collection');
  const style = params.get('style');
  const name = params.get('icon');
  if (Object.hasOwn(providers, requested)) $('collection').value = requested;
  if (Object.hasOwn(catalog.google, style)) $('style').value = style;
  if (name) $('search').value = name;
  render();
  const match = [...grid.querySelectorAll('button')].find(button => button.textContent === name);
  if (match) match.click();
} catch {
  $('summary').textContent = 'The icon catalog could not load. Refresh to retry.';
}
