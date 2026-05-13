import axios from 'axios';

// Na Vercel, /api já aponta para a própria origem
const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

export async function fetchLatestNews() {
  try {
    const response = await api.get('/news');
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar notícias:', error);
    return {
      success: false,
      items: [],
      error: error.response?.data?.error || 'Erro de conexão'
    };
  }
}

export async function forceProcessNews(token) {
  try {
    const response = await api.post('/force-run', {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao forçar processamento:', error);
    throw new Error(error.response?.data?.error || 'Erro ao atualizar. Verifique seu token.');
  }
}
