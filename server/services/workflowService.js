import { sources } from '../config/sources.js';
import { rssService } from './rssService.js';
import { deduplicateNews } from '../utils/deduplicateNews.js';
import { aiService } from './aiService.js';
import { discordService } from './discordService.js';
import { storageService } from './storageService.js';
import { logger } from './loggerService.js';
import { getBrazilTime } from '../utils/timezone.js';

import {classify} from '../../monitor.js';
export const workflowService = {
  async run() {
    const startTime = Date.now();
    logger.info('workflow', 'Iniciando execução do Nintendo Pulse...');

    try {
      // 1. Coleta RSS
      const rawItems = await rssService.fetchAll(sources);
      const totalCollected = rawItems.length;
      logger.info('workflow', `Total coletado bruto: ${totalCollected}`);

      // 2. Deduplicação e normalização
      if (!rawItems.length) throw Error('Nenhuma fonte retornou dados');
      const previous = await storageService.getLatestNews();
      const existing = new Map((previous?.items || []).map(i => [i.link,i]));
      let items = deduplicateNews(rawItems).map(item => {
        const c = classify(item);
        return {...item,franchise:c.families[0] || item.franchise, impactLevel:c.ids.length?'Alto':item.impactLevel, tracked:c.ids.length>0}
      }).sort((a,b)=>Number(b.tracked)-Number(a.tracked));
      const totalAfterDedup = items.length;
      logger.info('workflow', `Total após deduplicação: ${totalAfterDedup}`);

      // 3. Integração com IA (Apenas as X primeiras pra não estourar cota)
      // O resto fica com fallback
      let aiProcessedCount = 0;
      let aiFailedCount = 0;
      let aiDisabled = !process.env.GEMINI_API_KEY;

      const enrichedItems = [];
      for (const item of items) {
        // Envia pra IA apenas de alto impacto ou recentes (limite de 10 por run)
        if (existing.get(item.link)?.aiStatus === 'success') {
          enrichedItems.push({...existing.get(item.link),franchise:item.franchise});
        } else if (!aiDisabled && aiProcessedCount + aiFailedCount < Number(process.env.PULSE_AI_LIMIT || 10) && item.impactLevel === 'Alto') {
          const enriched = await aiService.enrichNews(item);
          enrichedItems.push(enriched);
          if (enriched.aiStatus === 'success') aiProcessedCount++;
          else aiFailedCount++;
          
          // Delay anti-rate limit da Gemini
          await new Promise(r => setTimeout(r, 1500));
        } else {
          enrichedItems.push({
            ...item,
            aiStatus: aiDisabled ? 'disabled' : 'skipped'
          });
        }
      }

      // 4. Integração com Discord
      const discordResult = await discordService.sendNews(enrichedItems.filter(x=>!existing.has(x.link)));

      // 5. Salvar Dados
      const totalWithImage = enrichedItems.filter(i => i.imageType !== 'fallback').length;
      
      const payload = {
        updatedAt: new Date().toISOString(),
        updatedAtBrazil: getBrazilTime(),
        total: enrichedItems.length,
        items: enrichedItems
      };

      await storageService.saveLatestNews(payload);

      // 6. Salvar Status
      const durationMs = Date.now() - startTime;
      const executionStatus = {
        lastRunAt: payload.updatedAt,
        lastRunAtBrazil: payload.updatedAtBrazil,
        status: 'success',
        totalCollected,
        totalAfterDedup,
        totalWithImage,
        totalWithoutImage: totalAfterDedup - totalWithImage,
        aiStatus: aiDisabled ? 'disabled' : (aiFailedCount > 0 ? 'partial' : 'success'),
        aiProcessedCount,
        discordStatus: discordResult.status,
        discordSent: discordResult.sent,
        durationMs,
        errors: logger.getErrors()
      };

      await storageService.saveExecutionStatus(executionStatus);

      logger.info('workflow', `Execução concluída com sucesso em ${durationMs}ms`);
      return executionStatus;

    } catch (error) {
      logger.error('workflow', 'Falha crítica na execução do workflow', error);
      
      const durationMs = Date.now() - startTime;
      const errorStatus = {
        lastRunAt: new Date().toISOString(),
        lastRunAtBrazil: getBrazilTime(),
        status: 'failed',
        durationMs,
        errors: logger.getErrors()
      };
      
      await storageService.saveExecutionStatus(errorStatus);
      throw error;
    }
  }
};