import crypto from 'crypto';

export function createStableId(url) {
  if (!url) return crypto.randomBytes(8).toString('hex');
  return crypto.createHash('sha256').update(url).digest('hex').slice(0, 16);
}

export function normalizeTitle(title) {
  if (!title) return '';
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^a-z0-9]/g, ""); // Mantém apenas letras e números
}
