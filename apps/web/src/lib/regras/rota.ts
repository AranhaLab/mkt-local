import type { NomeIcone } from '@/components/ui/Icone';
import type { Coordenadas } from '@/types/domain';
import { procurarTexto } from './localizacao';

/**
 * Perto de mim (CLAUDE.md §13.23): ícone da atividade no mapa e rota de carro.
 * Rota da demonstração: servidor público de demonstração do OSRM (sem garantia de
 * disponibilidade). [PENDENTE] Produção usa um provedor contratado (Google ou Mapbox).
 */

/** Primeira regra que casar com a atividade (sem acento e sem diferenciar caixa) define o ícone. */
const ICONES_ATIVIDADE: Array<[string[], NomeIcone]> = [
  [['igreja', 'paroquia', 'templo', 'capela'], 'igreja'],
  [['oficina', 'mecanic', 'auto center', 'autopeca', 'borracharia', 'funilaria'], 'chave'],
  [['posto', 'combustivel'], 'combustivel'],
  [['restaurante', 'lanchonete', 'pizzaria', 'churrascaria', 'marmita'], 'talheres'],
  [['padaria', 'cafe', 'cafeteria', 'confeitaria'], 'cafe'],
  [['mercado', 'supermercado', 'hortifruti', 'mercearia', 'acougue'], 'cart'],
  [['farmacia', 'drogaria'], 'remedio'],
  [['clinica', 'consultorio', 'hospital', 'saude', 'dentista'], 'saude'],
  [['academia', 'crossfit', 'pilates'], 'peso'],
  [['salao', 'barbearia', 'beleza', 'estetica'], 'tesoura'],
  [['pet', 'veterinari'], 'paw'],
  [['escola', 'curso', 'aulas', 'colegio'], 'estudo'],
  [['moda', 'vestuario', 'roupa', 'confeccao', 'costura', 'calcado'], 'shirt'],
  [['construcao', 'material', 'reforma', 'ferragem'], 'rolo'],
];

export function iconeAtividade(atividade: string): NomeIcone {
  for (const [termos, icone] of ICONES_ATIVIDADE) {
    if (termos.some((t) => procurarTexto(t, atividade))) return icone;
  }
  return 'bag';
}

export interface Rota {
  /** Distância pelas ruas, em km. */
  distanciaKm: number;
  /** Tempo estimado de carro, em minutos (arredondado para cima, mínimo 1). */
  minutos: number;
  /** Trajeto para desenhar no mapa. */
  pontos: Coordenadas[];
}

export const ORIGEM_ROTAS = 'https://router.project-osrm.org';

/** URL da rota de carro no OSRM (longitude antes da latitude, como o serviço pede). */
export function urlRota(origem: Coordenadas, destino: Coordenadas): string {
  const p = (c: Coordenadas) => `${c.longitude.toFixed(6)},${c.latitude.toFixed(6)}`;
  return `${ORIGEM_ROTAS}/route/v1/driving/${p(origem)};${p(destino)}?overview=full&geometries=geojson`;
}

const numero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Lê a resposta do OSRM com cuidado: qualquer formato inesperado vira `null`. */
export function lerRota(resposta: unknown): Rota | null {
  if (!resposta || typeof resposta !== 'object') return null;
  const r = resposta as { code?: unknown; routes?: unknown };
  if (r.code !== 'Ok' || !Array.isArray(r.routes) || !r.routes.length) return null;
  const rota = r.routes[0] as {
    distance?: unknown;
    duration?: unknown;
    geometry?: { coordinates?: unknown };
  };
  if (!numero(rota.distance) || !numero(rota.duration) || rota.distance < 0 || rota.duration < 0) return null;
  const coordenadas = rota.geometry?.coordinates;
  if (!Array.isArray(coordenadas) || coordenadas.length < 2) return null;
  const pontos: Coordenadas[] = [];
  for (const c of coordenadas) {
    if (!Array.isArray(c) || !numero(c[0]) || !numero(c[1])) return null;
    if (Math.abs(c[1]) > 90 || Math.abs(c[0]) > 180) return null;
    pontos.push({ longitude: c[0], latitude: c[1] });
  }
  return {
    distanciaKm: rota.distance / 1000,
    minutos: Math.max(1, Math.ceil(rota.duration / 60)),
    pontos,
  };
}

/** "8 min", "1 h", "1 h 25 min". */
export function formatarDuracao(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
