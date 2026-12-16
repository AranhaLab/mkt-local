import type { Centavos } from '@/types/domain';

export const CATEGORIAS_CLASSIFICADOS = [
  'Eletrônicos',
  'Veículos',
  'Casa e móveis',
  'Esporte e lazer',
  'Outros',
] as const;
export type CategoriaClassificado = (typeof CATEGORIAS_CLASSIFICADOS)[number];

export interface Classificado {
  id: string;
  tipo: 'venda' | 'procura';
  titulo: string;
  categoria: CategoriaClassificado;
  descricao: string;
  bairro: string;
  precoCentavos: Centavos | null;
  contato?: string;
  foto?: string;
}
