import { logger } from './loggerService.js';

export const discordService = {
  async sendNews(newsItems, force = false) {
    if (!process.env.DISCORD_WEBHOOK_URL) {
      logger.info('discord', 'Webhook não configurado, pulando envio.');
      return { status: 'disabled', sent: 0 };
    }

    // Filtra apenas notícias de alto impacto ou force (se quisermos enviar tudo)
    // Para evitar spam, limitamos o envio
    const itemsToSend = newsItems.filter(n => n.impactLevel === 'Alto' && n.aiStatus === 'success');
    
    if (itemsToSend.length === 0) {
      logger.info('discord', 'Nenhuma notícia de alto impacto para enviar.');
      return { status: 'success', sent: 0 };
    }

    let sentCount = 0;

    for (const item of itemsToSend.slice(0, 5)) { // Máximo de 5 por execução para não dar rate limit
      try {
        const embed = {
          title: item.translatedTitle || item.title,
          url: item.link,
          description: item.summaryPtBr || item.summary,
          color: item.isRumor ? 16753920 : 15158332, // Laranja p/ rumor, Vermelho Nintendo
          timestamp: new Date().toISOString(),
          footer: { text: `Fonte: ${item.sourceInfo?.name}` }
        };

        if (item.imageType !== 'fallback' && item.imageUrl) {
          embed.image = { url: item.imageUrl };
        }

        const response = await fetch(process.env.DISCORD_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ embeds: [embed] })
        });

        if (!response.ok) {
          logger.error('discord', `Falha ao enviar webhook HTTP ${response.status}`);
        } else {
          sentCount++;
        }
        
        // Sleep basico para evitar rate limit do discord
        await new Promise(r => setTimeout(r, 1000));
      } catch (err) {
        logger.error('discord', `Erro fatal ao enviar para o discord`, err);
      }
    }

    logger.info('discord', `Enviadas ${sentCount} notícias para o Discord.`);
    return { status: 'success', sent: sentCount };
  }
};
