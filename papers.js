async function loadRecentPapers() {
  const base = 'https://brain-body-cognition.github.io/papers/';
  const response = await fetch(base + 'catalog.json');
  if (!response.ok) return;
  const { papers } = await response.json();
  const cards = document.createDocumentFragment();
  for (const paper of papers.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)) {
    if (!paper.title || !paper.urls?.html?.startsWith(base)) continue;
    const card = document.createElement('article');
    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = paper.status === 'working-paper' ? 'Working Paper ' + paper.number : paper.date;
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = paper.urls.html;
    link.textContent = paper.title;
    heading.append(link);
    card.append(meta, heading);
    cards.append(card);
  }
  if (cards.childElementCount) document.getElementById('papers').replaceChildren(cards);
}
// Keep the static paper card if the catalogue is unavailable.
loadRecentPapers().catch(() => {});
