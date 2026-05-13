import { workflowService } from '../server/services/workflowService.js';
import { storageService } from '../server/services/storageService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  // Proteção de rota
  const authHeader = req.headers.authorization;
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ success: false, error: 'Não autorizado' });
  }

  try {
    // Rate limit basico (nao roda se rodou nos ultimos 5 min)
    const status = await storageService.getExecutionStatus();
    if (status?.lastRunAt) {
      const lastRun = new Date(status.lastRunAt).getTime();
      const now = Date.now();
      if (now - lastRun < 5 * 60 * 1000) {
        return res.status(429).json({ 
          success: false, 
          error: 'Execução muito recente. Aguarde 5 minutos.' 
        });
      }
    }

    const result = await workflowService.run();
    return res.status(200).json({
      success: true,
      message: 'Workflow executado com sucesso',
      data: result
    });
  } catch (error) {
    console.error('API /force-run Error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao executar o workflow manual'
    });
  }
}
