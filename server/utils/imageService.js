import * as cheerio from 'cheerio';

export async function extractOgImage(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      signal: AbortSignal.timeout(3000)
    });
    
    if (!response.ok) return null;
    const html = await response.text();
    const $ = cheerio.load(html);
    
    const ogImage = $('meta[property="og:image"]').attr('content');
    if (ogImage && ogImage.startsWith('http')) return ogImage;
    
    const twitterImage = $('meta[name="twitter:image"]').attr('content');
    if (twitterImage && twitterImage.startsWith('http')) return twitterImage;
    
    return null;
  } catch (error) {
    return null;
  }
}

export async function resolveImage(item) {
  // 1. Tenta pegar a imagem que veio nativamente do RSS parser (enclosure, content:encoded, media:content)
  let imageUrl = item.image || item.enclosure?.url || null;
  let imageType = 'real';
  let imageCredit = 'RSS';

  // 2. Se não veio no RSS, tenta extrair da página original via fetch+cheerio
  if (!imageUrl && item.link) {
    imageUrl = await extractOgImage(item.link);
    if (imageUrl) {
      imageType = 'og';
      imageCredit = 'Open Graph';
    }
  }

  // 3. Fallback genérico se nada der certo
  if (!imageUrl) {
    imageUrl = '/fallback-news.jpg'; // Usaremos um genérico visual
    imageType = 'fallback';
    imageCredit = 'Fallback';
  }

  return { imageUrl, imageType, imageCredit };
}
