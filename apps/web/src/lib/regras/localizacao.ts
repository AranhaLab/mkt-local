import type { Coordenadas } from '@/types/domain';

const rad = (graus: number) => (graus * Math.PI) / 180;

/** Distância geográfica em linha reta. Não entra no cálculo de frete. */
export function distanciaEmKm(a: Coordenadas, b: Coordenadas): number {
  const lat = Math.sin(rad(b.latitude - a.latitude) / 2);
  const lon = Math.sin(rad(b.longitude - a.longitude) / 2);
  const h = lat ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * lon ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function procurarTexto(termo: string, texto: string): boolean {
  const normalizar = (valor: string) =>
    valor
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('pt-BR')
      .trim();
  const base = normalizar(texto);
  return normalizar(termo)
    .split(/\s+/)
    .every(
      (palavra) =>
        base.includes(palavra) ||
        (palavra.length > 3 && palavra.endsWith('s') && base.includes(palavra.slice(0, -1))),
    );
}
