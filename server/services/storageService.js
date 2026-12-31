import fs from 'fs/promises';
import path from 'path';
import { put, list } from '@vercel/blob';

const STORAGE_DRIVER = process.env.STORAGE_DRIVER || 'local';
const DATA_DIR = path.join(process.cwd(), '.data');

// Inicializa diretório local se necessário
async function initLocal() {
  if (STORAGE_DRIVER !== 'local') return;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (err) {}
}

export const storageService = {
  async saveLatestNews(data) {
    if (STORAGE_DRIVER === 'local') {
      await initLocal();
      await fs.writeFile(path.join(DATA_DIR, 'latest.json'), JSON.stringify(data, null, 2));
      return true;
    } 
    
    if (STORAGE_DRIVER === 'vercel-blob') {
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        console.warn('BLOB_READ_WRITE_TOKEN ausente. Fallback para memória (não persistente).');
        return false;
      }
      await put('latest.json', JSON.stringify(data), {
        access: 'public',
        addRandomSuffix: false
      });
      return true;
    }
    
    return false;
  },

  async getLatestNews() {
    if (STORAGE_DRIVER === 'local') {
      try {
        const file = await fs.readFile(path.join(DATA_DIR, 'latest.json'), 'utf-8');
        return JSON.parse(file);
      } catch (err) {
        return null;
      }
    }

    if (STORAGE_DRIVER === 'vercel-blob') {
      try {
        // Usa a URL pública do blob se disponível ou faz fetch na API
        const {blobs} = await list({prefix:'latest.json'}); const blob = blobs.find(b => b.pathname === 'latest.json'); if (!blob) return null; const response = await fetch(blob.url);
        if (!response.ok) return null;
        return await response.json();
      } catch (err) {
        return null;
      }
    }

    return null;
  },

  async saveExecutionStatus(status) {
    if (STORAGE_DRIVER === 'local') {
      await initLocal();
      await fs.writeFile(path.join(DATA_DIR, 'status.json'), JSON.stringify(status, null, 2));
      return true;
    }

    if (STORAGE_DRIVER === 'vercel-blob') {
      if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
      await put('status.json', JSON.stringify(status), {
        access: 'public',
        addRandomSuffix: false
      });
      return true;
    }
    return false;
  },

  async getExecutionStatus() {
    if (STORAGE_DRIVER === 'local') {
      try {
        const file = await fs.readFile(path.join(DATA_DIR, 'status.json'), 'utf-8');
        return JSON.parse(file);
      } catch (err) {
        return null;
      }
    }

    if (STORAGE_DRIVER === 'vercel-blob') {
       try {
        const {blobs} = await list({prefix:'status.json'}); const blob = blobs.find(b => b.pathname === 'status.json'); if (!blob) return null; const response = await fetch(blob.url);
        if (!response.ok) return null;
        return await response.json();
      } catch (err) {
        return null;
      }
    }
    return null;
  }
};