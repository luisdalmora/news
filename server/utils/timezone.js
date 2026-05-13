import { formatInTimeZone } from 'date-fns-tz';

export function getBrazilTime() {
  const date = new Date();
  return formatInTimeZone(date, 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
}
