const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
const OFFLINE_KEY = 'mun-offline-workspace-v1';
const when = value => value ? new Date(value.length === 10 ? value + 'T12:00:00' : value).toLocaleString([], value.length === 10 ? {dateStyle:'medium'} : {dateStyle:'medium', timeStyle:'short'}) : 'No due date';

export function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function linkedRecords(record, records) {
  const ids = record.data?.linkedIds;
  return Array.isArray(ids) ? records.filter(item => !item.archived && ids.includes(item.id)) : [];
}

export function tradeRows(value) {
  return String(value ?? '').split('\n').filter(line => line.trim()).map(line => line.split('|').map(cell => cell.trim()));
}

export function submissionSummary(records, phase) {
  const active = records.filter(r => !r.archived && (r.data?.phase || (r.kind === 'submissions' ? 'Project phase' : 'General')) === phase);
  const items = active.filter(r => r.kind === 'submissions');
  const reviews = active.filter(r => r.kind === 'reviews');
  return {items, reviews, complete:items.filter(r => r.status === 'Done').length};
}

export function packetText(records, phase, getName) {
  const {items, reviews} = submissionSummary(records, phase);
  const lines = ['# ' + phase + ' submission packet', ''];
  for (const item of items) {
    lines.push('## ' + item.title, '- Status: ' + item.status, '- Owner: ' + getName(item.owner));
    if (item.due_at) lines.push('- Due: ' + item.due_at);
    for (const [key, label] of [['url','Deliverable'],['notes','Acceptance criteria'],['evidence','Evidence or receipt'],['citations','Citations']]) {
      if (item.data[key]) lines.push('- ' + label + ': ' + item.data[key]);
    }
    if (item.data.file) lines.push('- Shared attachment: ' + item.data.file.name + ' (open in the Project Hub)');
    for (const evidence of linkedRecords(item, records)) {
      lines.push('- Linked ' + evidence.kind + ': ' + evidence.title + ' (' + evidence.status + ')');
      for (const key of ['source','url','citation','evidence','feedback']) {
        if (evidence.data?.[key]) lines.push('  - ' + evidence.data[key]);
      }
    }
    lines.push('');
  }
  lines.push('## Mentor reviews', ...reviews.map(r => '- ' + r.title + ' · ' + r.status + (r.data.feedback ? ' · ' + r.data.feedback : '')), '');
  return lines.join('\n');
}

function sortByDue(a, b) {
  return (a.due_date || a.due_at || 'z').localeCompare(b.due_date || b.due_at || 'z');
}

export function renderMissionBrief(section, tasks, records, userId, actions) {
  const open = tasks.filter(task => task.status !== 'Done');
  const assigned = open.filter(task => task.assignee === userId).sort(sortByDue);
  const milestones = open.filter(task => task.kind === 'deadline' && (task.due_date || task.due_at)).sort(sortByDue);
  const blocked = open.filter(task => task.blocked);
  const reviews = records.filter(r => !r.archived && r.kind === 'reviews' && ['Ready for review','Changes requested'].includes(r.status));
  const taskItem = t => `<li><button type="button" data-brief-task="${esc(t.id)}">${esc(t.title)}</button><small>${esc(when(t.due_date || t.due_at))}${t.blocker ? ' · ' + esc(t.blocker) : ''}</small></li>`;
  const panel = (title, rows, item, empty) => `<section class="card"><h3>${title} <small>${rows.length}</small></h3>${rows.length ? '<ul class="workspace-list">' + rows.slice(0, 5).map(item).join('') + '</ul>' : '<p class="muted">' + empty + '</p>'}</section>`;
  section.innerHTML = `<h2>Mission dashboard</h2><div class="two">
    ${panel('My open work', assigned, taskItem, 'You have no open assignments.')}
    ${panel('Team deadlines', milestones, taskItem, 'No open milestones with dates.')}
    ${panel('Blockers', blocked, taskItem, 'No open work is marked blocked.')}
    ${panel('Review queue', reviews, r => `<li><button type="button" data-brief-record="${esc(r.id)}">${esc(r.title)}</button><small>${esc(r.status)}</small></li>`, 'No reviews need action.')}
  </div>`;
  section.querySelectorAll('[data-brief-task]').forEach(button => button.onclick = () => actions.task(button.dataset.briefTask));
  section.querySelectorAll('[data-brief-record]').forEach(button => button.onclick = () => actions.record(button.dataset.briefRecord));
}

export function readOffline() {
  try { return JSON.parse(localStorage.getItem(OFFLINE_KEY)); } catch { return null; }
}

export function clearOffline() {
  try { localStorage.removeItem(OFFLINE_KEY); } catch {}
}

export function saveOffline(userId, tasks, pins = []) {
  const snapshot = {
    userId, savedAt:new Date().toISOString(),
    tasks:tasks.filter(t => t.kind === 'deadline' && t.status !== 'Done').sort(sortByDue).map(t => ({
      title:t.title, date:t.due_date || t.due_at
    })),
    pins
  };
  localStorage.setItem(OFFLINE_KEY, JSON.stringify(snapshot));
}

export function renderOffline(view, snapshot, actions) {
  view.innerHTML = `<section class="card">
    <div class="row spread"><h1>Offline workspace</h1><button id="offline-back" type="button">${actions.backLabel}</button></div>
    ${snapshot ? `<p>Read-only copy saved ${esc(when(snapshot.savedAt))}. This copy is available to anyone using this browser profile until you clear it or sign out.</p>
    <h2>Team deadlines</h2><ul class="workspace-list">${snapshot.tasks.map(t => `<li><strong>${esc(t.title)}</strong><small>${esc(when(t.date))}</small></li>`).join('') || '<li>No deadlines in this copy.</li>'}</ul>
    <h2>Pinned references and notes</h2><ul class="workspace-list">${snapshot.pins.map(p => `<li><strong>${esc(p.title)}</strong><p>${esc(p.body)}</p>${httpsUrl(p.url) ? `<a href="${esc(httpsUrl(p.url))}" target="_blank" rel="noopener noreferrer">Open source when connected</a>` : ''}</li>`).join('') || '<li>No pinned notes or references.</li>'}</ul>
    <button id="offline-clear" type="button">Clear saved copy</button>` : '<p>No offline copy is saved. Save one from Search while signed in.</p>'}
  </section><section id="offline-minecraft"></section>`;
  view.querySelector('#offline-back').onclick = actions.back;
  if (snapshot) view.querySelector('#offline-clear').onclick = actions.clear;
  actions.minecraft?.(view.querySelector('#offline-minecraft'));
}

export function renderSearch(view, {tasks, records, references, labels, snapshot, actions}) {
  const indexed = [
    ...tasks.map(t => ({id:t.id, kind:'Task', title:t.title, body:t.description || '', open:() => actions.task(t.id)})),
    ...records.filter(r => !r.archived).map(r => ({
      id:r.id, kind:labels[r.kind], title:r.title, searchable:Object.values(r.data ?? {}).filter(v => typeof v === 'string').join(' '),
      body:r.data.notes || r.data.summary || r.data.rationale || r.data.statement || '',
      url:r.data.url || r.data.source, open:() => actions.record(r.id),
      pinnable:['research','meetings','decisions','assumptions'].includes(r.kind)
    })),
    ...references.map(([tag,title,url,body]) => ({id:url, kind:tag, title, url, body, pinnable:true}))
  ];
  let pins = snapshot?.pins ?? [];
  view.innerHTML = `<h1>Search workspace</h1>
    <label>Find tasks, project records, or references<input type="search" id="workspace-query" autocomplete="off"></label>
    <section class="card"><h2>Offline access</h2><p>Save team deadlines and the notes or reference summaries you choose to pin. Use this on a browser profile you trust.</p>
      <div class="row"><button id="offline-save" type="button">Save offline copy</button><button id="offline-open" type="button">Open offline workspace</button></div>
      <p id="offline-status" role="status"></p></section><div id="workspace-results"></div>`;
  const input = view.querySelector('#workspace-query');
  const results = view.querySelector('#workspace-results');
  const status = view.querySelector('#offline-status');
  function save(nextPins) {
    try {
      actions.save(nextPins);
      pins = nextPins;
      status.textContent = 'Offline copy saved · ' + pins.length + ' pinned.';
      draw();
    } catch (error) { status.textContent = error.message || 'Could not save an offline copy.'; }
  }
  function draw() {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = words.length ? indexed.filter(item => words.every(word => (
      (item.title + ' ' + item.kind + ' ' + item.body + ' ' + (item.searchable || '')).toLowerCase().includes(word)
    ))) : indexed.filter(item => pins.some(pin => pin.id === item.id));
    results.innerHTML = `<p role="status">${words.length ? matches.length + ' results' : 'Pinned items'}</p><div class="hub-records">${matches.slice(0, 60).map((item,i) => `
      <article class="card"><span class="pill">${esc(item.kind)}</span><h2>${esc(item.title)}</h2><p>${esc(String(item.body).slice(0, 330))}</p>
      <div class="row">${item.open ? `<button type="button" data-search-open="${i}">Open</button>` : `<a href="${esc(httpsUrl(item.url))}" target="_blank" rel="noopener noreferrer">Open source</a>`}
      ${item.pinnable ? `<button type="button" data-search-pin="${i}">${pins.some(p => p.id === item.id) ? 'Unpin' : 'Pin for offline'}</button>` : ''}</div></article>`).join('')}</div>`;
    results.querySelectorAll('[data-search-open]').forEach(b => b.onclick = matches[Number(b.dataset.searchOpen)].open);
    results.querySelectorAll('[data-search-pin]').forEach(b => b.onclick = () => {
      const {id,title,body,url} = matches[Number(b.dataset.searchPin)];
      save(pins.some(p => p.id === id) ? pins.filter(p => p.id !== id) : [...pins, {id,title,body:String(body).slice(0, 4000),url}]);
    });
  }
  view.querySelector('#offline-save').onclick = () => save(pins);
  view.querySelector('#offline-open').onclick = actions.offline;
  input.oninput = draw;
  draw();
}
