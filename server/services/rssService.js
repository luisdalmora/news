import Parser from 'rss-parser';
import { logger } from './loggerService.js';
import { resolveImage } from '../utils/imageService.js';
import { createStableId } from '../utils/createStableId.js';
import { categoryService } from './categoryService.js';

const parser = new Parser({
  customFields: {
    item: ['media:content', 'media:thumbnail', 'content:encoded', 'enclosure'],
  }
});

export const rssService = {
  async fetchFromSource(source) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout por fonte
      
      const response = await fetch(source.rssUrl, { signal: controller.signal });
      clearTimeout(timeout);
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const text = await response.text();
      const feed = await parser.parseString(text);
      
      logger.info('rss', `[${source.name}] coletou ${feed.items.length} itens`);
      
      const items = [];
      // Limitar a 15 itens por fonte para não sobrecarregar
      for (const item of feed.items.slice(0, 15)) {
        
        // Resolve imagem
        let imageUrl = null;
        if (item.enclosure?.url) imageUrl = item.enclosure.url;
        else if (item['media:content']?.$?.url) imageUrl = item['media:content'].$.url;
        else if (item['media:thumbnail']?.$?.url) imageUrl = item['media:thumbnail'].$.url;
        
        const contentStr = item['content:encoded'] || item.content || '';
        // Extrai img tag se tiver no content e não achou ainda
        if (!imageUrl) {
          const match = contentStr.match(/<img[^>]+src="([^">]+)"/);
          if (match) imageUrl = match[1];
        }

        const baseItem = {
          id: createStableId(item.link),
          title: item.title,
          link: item.link,
          pubDate: item.pubDate || new Date().toISOString(),
          summary: item.contentSnippet || item.summary || contentStr.substring(0, 200).replace(/<[^>]*>?/gm, ''),
          sourceInfo: source,
          image: imageUrl
        };

        const imageResolved = await resolveImage(baseItem);
        const classification = categoryService.classify(baseItem.title, baseItem.summary, source);

        if (classification.category !== 'Lixo') {
           items.push({
             ...baseItem,
             ...imageResolved,
             ...classification
           });
        }
      }

      return items;
    } catch (err) {
      logger.error('rss', `[${source.name}] falhou: ${err.message}`);
      return [];
    }
  },

  async fetchAll(sources) {
    const activeSources = sources.filter(s => s.enabled);
    const promises = activeSources.map(source => this.fetchFromSource(source));
    
    const results = await Promise.allSettled(promises);
    let allItems = [];
    
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        allItems = allItems.concat(result.value);
      }
    });
    
    return allItems;
  }
};
