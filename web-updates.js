const SNAPSHOT_URL = 'https://raw.githubusercontent.com/CSpatz1014/Mun-or-Bust/web-updates/web-updates.json';
const CACHE_KEY = 'mun-web-updates-v1';

function readCachedSnapshot() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch {
    return null;
  }
}

function add(parent, tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

function addLink(parent, title, url) {
  try {
    const target = new URL(url);
    if (target.protocol !== 'https:') return false;
    const link = add(parent, 'a', title);
    link.href = target.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return true;
  } catch {
    return false;
  }
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {dateStyle: 'medium'});
}

function render(section, snapshot, cached = false) {
  section.replaceChildren();
  add(section, 'h2', 'Weekly web updates');
  if (!snapshot) {
    add(section, 'p', 'The weekly snapshot is unavailable. The reference links below are still available.');
    return;
  }

  add(section, 'p', (cached ? 'Saved snapshot from ' : 'Sources checked ') + formatDate(snapshot.checkedAt));
  const sources = add(section, 'ul', '');
  for (const source of snapshot.sources) {
    const entry = document.createElement('li');
    if (!addLink(entry, source.title, source.url)) continue;
    let status = source.lastSuccess ? 'checked ' + formatDate(source.lastSuccess) : 'awaiting first successful check';
    if (source.changedAt) status += ' · page content changed ' + formatDate(source.changedAt);
    if (source.unavailable) status += ' · latest check unavailable';
    entry.append(' · ' + status);
    sources.append(entry);
  }

  if (snapshot.resources.length) {
    add(section, 'h3', 'Resources from the challenge organizer');
    const resources = add(section, 'ul', '');
    for (const resource of snapshot.resources) {
      const entry = document.createElement('li');
      if (addLink(entry, resource.title, resource.url)) resources.append(entry);
    }
  }
}

export async function showWebUpdates(section) {
  const cached = readCachedSnapshot();
  if (cached) render(section, cached, true);
  else {
    add(section, 'h2', 'Weekly web updates');
    add(section, 'p', 'Loading the latest snapshot…');
  }
  try {
    const response = await fetch(SNAPSHOT_URL, {signal: AbortSignal.timeout(8000)});
    if (!response.ok) throw Error('Snapshot unavailable');
    const snapshot = await response.json();
    if (!snapshot.checkedAt || !Array.isArray(snapshot.sources) || !Array.isArray(snapshot.resources)) {
      throw Error('Invalid snapshot');
    }
    render(section, snapshot);
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot)); } catch {}
  } catch {
    render(section, cached, Boolean(cached));
  }
}
