async function loadRecentOutputs() {
  const base = 'https://brain-body-cognition.github.io/outputs/';
  const response = await fetch(base + 'catalog.json', { cache: 'no-cache' });
  if (!response.ok) return;
  const { outputs } = await response.json();
  const frag = document.createDocumentFragment();
  for (const paper of outputs.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 4)) {
    if (!paper.title || !paper.urls?.html?.startsWith(base)) continue;
    const row = document.createElement('div');
    row.className = 'paper-row';
    const meta = document.createElement('span');
    meta.className = 'paper-meta';
    if (paper.status === 'working-paper' && paper.number) {
      meta.textContent = 'Working Paper ' + paper.number;
    } else if (paper.venue && paper.year) {
      meta.textContent = paper.venue + ', ' + paper.year;
    } else {
      meta.textContent = paper.resource_type === 'dataset' ? 'Dataset, ' + paper.year : paper.resource_type === 'software' ? 'Software, ' + paper.year + (paper.version ? ' · v' + paper.version : '') : (paper.year ? String(paper.year) : (paper.date || ''));
    }
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = paper.urls.html;
    link.textContent = paper.title;
    heading.append(link);
    row.append(meta, heading);
    frag.append(row);
  }
  const host = document.getElementById('papers');
  if (host && frag.childElementCount) host.replaceChildren(frag);
}
loadRecentOutputs().catch(() => {});
