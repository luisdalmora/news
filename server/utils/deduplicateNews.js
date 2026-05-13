import { normalizeTitle } from './createStableId.js';

export function deduplicateNews(items) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  const result = [];

  // Ordena itens para dar preferência: 1. Imagem real, 2. Fonte mais confiável (Alta > Media)
  const sortedItems = [...items].sort((a, b) => {
    // Oficialidade ganha sempre
    if (a.sourceInfo?.type === 'official' && b.sourceInfo?.type !== 'official') return -1;
    if (a.sourceInfo?.type !== 'official' && b.sourceInfo?.type === 'official') return 1;

    // Confiabilidade da fonte
    const relA = a.sourceInfo?.reliability === 'alta' ? 2 : 1;
    const relB = b.sourceInfo?.reliability === 'alta' ? 2 : 1;
    if (relA !== relB) return relB - relA;

    // Ter imagem real dá pontos extras
    const imgA = a.imageType === 'real' ? 1 : 0;
    const imgB = b.imageType === 'real' ? 1 : 0;
    if (imgA !== imgB) return imgB - imgA;

    return 0; // Se tudo igual, a ordem original se mantém
  });

  for (const item of sortedItems) {
    const urlId = item.link?.split('?')[0]; // Remove querystrings para comparar url base
    const titleNorm = normalizeTitle(item.title);

    if (urlId && seenUrls.has(urlId)) continue;
    if (titleNorm && seenTitles.has(titleNorm)) continue;

    if (urlId) seenUrls.add(urlId);
    if (titleNorm) seenTitles.add(titleNorm);
    
    result.push(item);
  }

  // Volta para ordem de publicação (mais nova primeiro)
  return result.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
}
