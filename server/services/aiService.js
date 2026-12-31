import { GoogleGenAI } from '@google/genai';
import { logger } from './loggerService.js';

export const aiService = {
  async enrichNews(item) {
    if (!process.env.GEMINI_API_KEY) {
      return {
        ...item,
        aiStatus: 'disabled'
      };
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        Analise a seguinte notícia de videogame.
        Título Original: ${item.title}
        Resumo/Conteúdo: ${item.summary || item.contentSnippet || item.content || ''}
        Fonte: ${item.sourceInfo?.name || 'Desconhecida'}

        Retorne APENAS um JSON válido com a seguinte estrutura e preencha os dados em Português Brasileiro (pt-BR):
        {
          "translatedTitle": "Título traduzido e atrativo",
          "summaryPtBr": "Resumo de até 3 frases sobre o que trata a notícia e por que importa",
          "tags": ["Tag1", "Tag2"],
          "impactLevel": "Baixo" | "Médio" | "Alto",
          "isRumor": true|false,
          "rumorConfidence": "Baixa" | "Média" | "Alta" | null
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      let text = response.text;
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const aiData = JSON.parse(text);

      return {
        ...item,
        translatedTitle: String(aiData.translatedTitle||item.title),
        summaryPtBr: String(aiData.summaryPtBr||item.summary),
        tags: Array.isArray(aiData.tags)?aiData.tags.map(String):[],
        impactLevel: ['Alto','Médio','Baixo'].includes(aiData.impactLevel)?aiData.impactLevel:item.impactLevel,
        isRumor: item.isRumor || aiData.isRumor===true,
        rumorConfidence: aiData.rumorConfidence,
        aiStatus: 'success'
      };
    } catch (error) {
      logger.error('ai', `Falha ao enriquecer notícia ${item.title}`, error);
      return {
        ...item,
        aiStatus: 'failed'
      };
    }
  }
};