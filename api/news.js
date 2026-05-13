import { storageService } from '../server/services/storageService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const data = await storageService.getLatestNews();
    const status = await storageService.getExecutionStatus();

    if (!data) {
      return res.status(404).json({ 
        success: false, 
        error: 'Nenhuma notícia encontrada.',
        status: status || null
      });
    }

    return res.status(200).json({
      success: true,
      ...data,
      status: status || null
    });
  } catch (error) {
    console.error('API /news Error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro interno ao buscar notícias' 
    });
  }
}
