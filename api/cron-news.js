import { workflowService } from '../server/services/workflowService.js';

export default async function handler(req, res) {
  // A Vercel envia um header especial para requisições de cron
  // Se não for da Vercel ou não tiver o CRON_SECRET, rejeita.
  const authHeader = req.headers.authorization;
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ success: false, error: 'Não autorizado' });
  }

  try {
    const result = await workflowService.run();
    return res.status(200).json({
      success: true,
      message: 'Cron executado com sucesso',
      data: result
    });
  } catch (error) {
    console.error('API /cron-news Error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao executar o cron'
    });
  }
}
