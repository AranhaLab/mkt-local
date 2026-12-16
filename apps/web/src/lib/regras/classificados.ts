import type { NomeIcone } from '@/components/ui/Icone';
import type { Centavos, Coordenadas } from '@/types/domain';
import { distanciaEmKm, procurarTexto } from './localizacao';

/**
 * Classificados (CLAUDE.md §13.25): anúncios gratuitos de pessoas comuns, de produto ou
 * de serviço. O marketplace é para estabelecimentos; aqui é para todo mundo.
 */

/** Produto pede estado (novo ou usado); serviço e comida caseira não têm estado. */
export type NaturezaClassificado = 'produto' | 'servico' | 'comida';
export type EstadoItem = 'novo' | 'usado';
export type TipoClassificado = 'venda' | 'procura';
/** Primeiro nível do menu: Serviços ou Produtos. Comida caseira entra em Produtos. */
export type GrupoClassificado = 'servico' | 'produto';

export const GRUPOS_CLASSIFICADOS: ReadonlyArray<{ id: GrupoClassificado; nome: string; icone: NomeIcone }> =
  [
    { id: 'servico', nome: 'Serviços', icone: 'chave' },
    { id: 'produto', nome: 'Produtos', icone: 'bag' },
  ];

export interface CategoriaClassificado {
  id: string;
  nome: string;
  icone: NomeIcone;
  natureza: NaturezaClassificado;
  /** Exemplos curtos que ajudam a pessoa a escolher a categoria certa. */
  exemplos: string;
}

export const CATEGORIAS_CLASSIFICADOS: readonly CategoriaClassificado[] = [
  {
    id: 'reformas',
    nome: 'Reformas e reparos',
    icone: 'rolo',
    natureza: 'servico',
    exemplos: 'Pintura, pedreiro, eletricista, encanador',
  },
  {
    id: 'limpeza',
    nome: 'Limpeza e diaristas',
    icone: 'limpeza',
    natureza: 'servico',
    exemplos: 'Diarista, faxina, passadeira',
  },
  {
    id: 'comida',
    nome: 'Bolos, doces e marmitas',
    icone: 'bolo',
    natureza: 'comida',
    exemplos: 'Bolos, docinhos, marmitas',
  },
  {
    id: 'beleza',
    nome: 'Beleza e estética',
    icone: 'tesoura',
    natureza: 'servico',
    exemplos: 'Cabelo, unhas, maquiagem',
  },
  {
    id: 'aulas',
    nome: 'Aulas e cursos',
    icone: 'estudo',
    natureza: 'servico',
    exemplos: 'Reforço escolar, música, idiomas',
  },
  {
    id: 'fretes',
    nome: 'Fretes e mudanças',
    icone: 'truck',
    natureza: 'servico',
    exemplos: 'Carreto, mudança, entregas',
  },
  {
    id: 'pets',
    nome: 'Pets: banho, tosa e cuidados',
    icone: 'paw',
    natureza: 'servico',
    exemplos: 'Banho e tosa, passeio, hospedagem, adestramento',
  },
  {
    id: 'veiculos',
    nome: 'Veículos',
    icone: 'car',
    natureza: 'produto',
    exemplos: 'Carros, motos, bicicletas',
  },
  {
    id: 'imoveis',
    nome: 'Imóveis',
    icone: 'home',
    natureza: 'produto',
    exemplos: 'Casas, apartamentos, aluguel',
  },
  {
    id: 'eletronicos',
    nome: 'Eletrônicos',
    icone: 'phone',
    natureza: 'produto',
    exemplos: 'Celular, notebook, TV',
  },
  {
    id: 'casa',
    nome: 'Casa e móveis',
    icone: 'sofa',
    natureza: 'produto',
    exemplos: 'Sofá, mesa, eletrodomésticos',
  },
  {
    id: 'moda',
    nome: 'Moda e acessórios',
    icone: 'shirt',
    natureza: 'produto',
    exemplos: 'Roupas, calçados, bolsas',
  },
  {
    id: 'esporte',
    nome: 'Esporte e lazer',
    icone: 'ball',
    natureza: 'produto',
    exemplos: 'Bicicleta, instrumentos, academia',
  },
  {
    id: 'animais',
    nome: 'Animais e acessórios',
    icone: 'paw',
    natureza: 'produto',
    exemplos: 'Filhotes, aves, hamster, adoção, casinhas e acessórios',
  },
  { id: 'outros', nome: 'Outros', icone: 'tag', natureza: 'produto', exemplos: 'O que não se encaixa acima' },
];

export const ESTADOS_ITEM: Record<EstadoItem, string> = { novo: 'Novo', usado: 'Usado' };

export interface Classificado {
  id: string;
  tipo: TipoClassificado;
  titulo: string;
  categoriaId: string;
  /** Só para produto. */
  estado?: EstadoItem;
  descricao: string;
  bairro: string;
  precoCentavos: Centavos | null;
  contato?: string;
  foto?: string;
  /** Quem publicou (id do usuário). Exemplos da demonstração não têm autor. */
  autorId?: string;
  /** Pausado some da lista pública, mas continua em Conta › Meus anúncios. */
  pausado?: boolean;
  criadoEm?: string;
}

export const categoriaClassificado = (id: string): CategoriaClassificado =>
  CATEGORIAS_CLASSIFICADOS.find((c) => c.id === id) ??
  CATEGORIAS_CLASSIFICADOS[CATEGORIAS_CLASSIFICADOS.length - 1]!;

export const grupoDe = (categoriaId: string): GrupoClassificado =>
  categoriaClassificado(categoriaId).natureza === 'servico' ? 'servico' : 'produto';

export const categoriasDoGrupo = (grupo: GrupoClassificado) =>
  CATEGORIAS_CLASSIFICADOS.filter((c) => grupoDe(c.id) === grupo);

export const exigeEstado = (categoriaId: string) => categoriaClassificado(categoriaId).natureza === 'produto';

/** Rótulo da negociação conforme a natureza: "À venda"/"Procura-se" ou "Oferece serviço"/"Procura serviço". */
export function rotuloTipo(tipo: TipoClassificado, categoriaId: string): string {
  const natureza = categoriaClassificado(categoriaId).natureza;
  if (natureza === 'servico') return tipo === 'venda' ? 'Oferece serviço' : 'Procura serviço';
  if (natureza === 'comida') return tipo === 'venda' ? 'Sob encomenda' : 'Procura-se';
  return tipo === 'venda' ? 'À venda' : 'Procura-se';
}

/** Nomes da primeira versão (salvos no navegador) → categorias atuais. */
const CATEGORIA_ANTIGA: Record<string, string> = {
  Eletrônicos: 'eletronicos',
  Veículos: 'veiculos',
  'Casa e móveis': 'casa',
  'Esporte e lazer': 'esporte',
  'Animais e pets': 'animais',
  Outros: 'outros',
};

/**
 * Converte um anúncio salvo por qualquer versão para o formato atual. Devolve null se
 * o registro não for um anúncio reconhecível (dado corrompido no navegador).
 */
export function normalizarClassificado(bruto: unknown): Classificado | null {
  if (!bruto || typeof bruto !== 'object') return null;
  const a = bruto as Record<string, unknown>;
  if (typeof a.id !== 'string' || typeof a.titulo !== 'string') return null;
  const categoriaId =
    typeof a.categoriaId === 'string' && CATEGORIAS_CLASSIFICADOS.some((c) => c.id === a.categoriaId)
      ? a.categoriaId
      : (CATEGORIA_ANTIGA[String(a.categoria)] ?? 'outros');
  const estado = a.estado === 'novo' || a.estado === 'usado' ? a.estado : undefined;
  return {
    id: a.id,
    tipo: a.tipo === 'procura' ? 'procura' : 'venda',
    titulo: a.titulo,
    categoriaId,
    estado: exigeEstado(categoriaId) ? estado : undefined,
    descricao: typeof a.descricao === 'string' ? a.descricao : '',
    bairro: typeof a.bairro === 'string' ? a.bairro : '',
    precoCentavos: typeof a.precoCentavos === 'number' ? a.precoCentavos : null,
    contato: typeof a.contato === 'string' ? a.contato : undefined,
    foto: typeof a.foto === 'string' ? a.foto : undefined,
    autorId: typeof a.autorId === 'string' ? a.autorId : undefined,
    pausado: a.pausado === true,
    criadoEm: typeof a.criadoEm === 'string' ? a.criadoEm : undefined,
  };
}

export interface FiltrosClassificados {
  termo?: string;
  /** Serviços ou Produtos; com categoriaId, vale a categoria. */
  grupo?: GrupoClassificado;
  categoriaId?: string;
  tipo?: TipoClassificado;
  estado?: EstadoItem;
  bairro?: string;
  /** Em centavos. */
  precoMin?: number;
  precoMax?: number;
}

/**
 * Lista pública: esconde pausados e aplica os filtros. Com faixa de preço escolhida,
 * anúncios "a combinar" (sem preço) ficam de fora.
 */
export function filtrarClassificados(lista: Classificado[], f: FiltrosClassificados): Classificado[] {
  return lista.filter((a) => {
    if (a.pausado) return false;
    if (f.categoriaId && a.categoriaId !== f.categoriaId) return false;
    if (f.grupo && grupoDe(a.categoriaId) !== f.grupo) return false;
    if (f.tipo && a.tipo !== f.tipo) return false;
    if (f.estado && a.estado !== f.estado) return false;
    if (f.bairro && a.bairro !== f.bairro) return false;
    if (f.precoMin !== undefined || f.precoMax !== undefined) {
      if (a.precoCentavos === null) return false;
      if (f.precoMin !== undefined && a.precoCentavos < f.precoMin) return false;
      if (f.precoMax !== undefined && a.precoCentavos > f.precoMax) return false;
    }
    const categoria = categoriaClassificado(a.categoriaId).nome;
    return !f.termo || procurarTexto(f.termo, `${a.titulo} ${a.descricao} ${a.bairro} ${categoria}`);
  });
}

/** Quantidade de anúncios visíveis por categoria (para o menu lateral). */
export function contarPorCategoria(lista: Classificado[]): Record<string, number> {
  const contagem: Record<string, number> = {};
  for (const a of lista) if (!a.pausado) contagem[a.categoriaId] = (contagem[a.categoriaId] ?? 0) + 1;
  return contagem;
}

/** Bairros com anúncio visível, em ordem alfabética. */
export const bairrosDe = (lista: Classificado[]) =>
  [...new Set(lista.filter((a) => !a.pausado && a.bairro).map((a) => a.bairro))].sort((x, y) =>
    x.localeCompare(y, 'pt-BR'),
  );

/** Quantidade de anúncios visíveis em Serviços e em Produtos. */
export function contarPorGrupo(lista: Classificado[]): Record<GrupoClassificado, number> {
  const contagem = { servico: 0, produto: 0 };
  for (const a of lista) if (!a.pausado) contagem[grupoDe(a.categoriaId)]++;
  return contagem;
}

const normalizarBairro = (bairro: string) =>
  bairro
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/\s+/g, ' ')
    .trim();

/** Centro aproximado do bairro do anúncio (o anúncio só informa o bairro, nunca o endereço). */
export function centroDoBairro(
  bairro: string,
  centros: Record<string, Coordenadas>,
): Coordenadas | undefined {
  const alvo = normalizarBairro(bairro);
  const chave = Object.keys(centros).find((nome) => normalizarBairro(nome) === alvo);
  return chave ? centros[chave] : undefined;
}

/** Bairro conhecido mais perto da posição da pessoa. */
export function bairroMaisProximo(
  origem: Coordenadas,
  centros: Record<string, Coordenadas>,
): string | undefined {
  let melhor: { nome: string; km: number } | undefined;
  for (const [nome, centro] of Object.entries(centros)) {
    const km = distanciaEmKm(origem, centro);
    if (!melhor || km < melhor.km) melhor = { nome, km };
  }
  return melhor?.nome;
}

export type ClassificadoComDistancia = Classificado & { km: number | null };

/**
 * Com a localização da pessoa: distância aproximada (em linha reta até o centro do bairro),
 * mais perto primeiro. Bairro desconhecido fica no fim, e sai da lista quando há raio.
 */
export function ordenarPorProximidade(
  lista: Classificado[],
  origem: Coordenadas,
  centros: Record<string, Coordenadas>,
  raioKm?: number,
): ClassificadoComDistancia[] {
  return lista
    .map((a) => {
      const centro = centroDoBairro(a.bairro, centros);
      return { ...a, km: centro ? distanciaEmKm(origem, centro) : null };
    })
    .filter((a) => raioKm === undefined || (a.km !== null && a.km <= raioKm))
    .sort((x, y) => (x.km ?? Infinity) - (y.km ?? Infinity));
}
