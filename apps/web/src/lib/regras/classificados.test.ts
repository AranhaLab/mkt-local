import { describe, expect, it } from 'vitest';
import {
  bairroMaisProximo,
  bairrosDe,
  categoriasDoGrupo,
  contarPorGrupo,
  grupoDe,
  ordenarPorProximidade,
  contarPorCategoria,
  exigeEstado,
  filtrarClassificados,
  normalizarClassificado,
  rotuloTipo,
  type Classificado,
} from './classificados';

const base = (m: Partial<Classificado>): Classificado => ({
  id: 'x',
  tipo: 'venda',
  titulo: 'Anúncio',
  categoriaId: 'outros',
  descricao: 'Descrição longa o bastante',
  bairro: 'Centro',
  precoCentavos: 10000,
  ...m,
});

const lista = [
  base({
    id: 'pintura',
    titulo: 'Pintura de casas',
    categoriaId: 'reformas',
    precoCentavos: null,
    bairro: 'Zona 01',
  }),
  base({ id: 'sofa', titulo: 'Sofá usado', categoriaId: 'casa', estado: 'usado', precoCentavos: 150000 }),
  base({ id: 'vestido', titulo: 'Vestido novo', categoriaId: 'moda', estado: 'novo', precoCentavos: 32000 }),
  base({
    id: 'procura',
    tipo: 'procura',
    titulo: 'Procuro pintor',
    categoriaId: 'reformas',
    precoCentavos: 250000,
  }),
  base({ id: 'pausado', titulo: 'Bolo pausado', categoriaId: 'comida', pausado: true }),
];

describe('categorias e estado do item', () => {
  it('produto exige estado; serviço e comida caseira não', () => {
    expect(exigeEstado('casa')).toBe(true);
    expect(exigeEstado('reformas')).toBe(false);
    expect(exigeEstado('comida')).toBe(false);
  });

  it('rótulo da negociação muda para serviço', () => {
    expect(rotuloTipo('venda', 'reformas')).toBe('Oferece serviço');
    expect(rotuloTipo('procura', 'reformas')).toBe('Procura serviço');
    expect(rotuloTipo('venda', 'casa')).toBe('À venda');
    expect(rotuloTipo('venda', 'comida')).toBe('Sob encomenda');
  });
});

describe('normalizarClassificado', () => {
  it('converte o formato antigo (nome da categoria) para o id atual', () => {
    const a = normalizarClassificado({
      id: '1',
      titulo: 'TV',
      categoria: 'Eletrônicos',
      tipo: 'venda',
      precoCentavos: 85000,
    });
    expect(a?.categoriaId).toBe('eletronicos');
    expect(a?.pausado).toBe(false);
  });

  it('categoria desconhecida vai para Outros', () => {
    expect(normalizarClassificado({ id: '1', titulo: 'Coisa', categoria: 'Inexistente' })?.categoriaId).toBe(
      'outros',
    );
  });

  it('descarta estado em serviço e registro inválido', () => {
    expect(
      normalizarClassificado({ id: '1', titulo: 'Pintor', categoriaId: 'reformas', estado: 'novo' })?.estado,
    ).toBeUndefined();
    expect(normalizarClassificado({ titulo: 'sem id' })).toBeNull();
    expect(normalizarClassificado('lixo')).toBeNull();
  });
});

describe('filtrarClassificados', () => {
  it('nunca mostra anúncio pausado na lista pública', () => {
    expect(filtrarClassificados(lista, {}).map((a) => a.id)).not.toContain('pausado');
  });

  it('filtra por categoria, negociação e estado', () => {
    expect(filtrarClassificados(lista, { categoriaId: 'reformas' }).map((a) => a.id)).toEqual([
      'pintura',
      'procura',
    ]);
    expect(filtrarClassificados(lista, { tipo: 'procura' }).map((a) => a.id)).toEqual(['procura']);
    expect(filtrarClassificados(lista, { estado: 'novo' }).map((a) => a.id)).toEqual(['vestido']);
  });

  it('faixa de preço em centavos e sem os "a combinar"', () => {
    expect(filtrarClassificados(lista, { precoMin: 30000, precoMax: 200000 }).map((a) => a.id)).toEqual([
      'sofa',
      'vestido',
    ]);
  });

  it('busca no título, na descrição, no bairro e no nome da categoria', () => {
    expect(filtrarClassificados(lista, { termo: 'pintor' }).map((a) => a.id)).toEqual(['procura']);
    expect(filtrarClassificados(lista, { termo: 'moda' }).map((a) => a.id)).toEqual(['vestido']);
  });
});

describe('contagens do menu lateral', () => {
  it('conta por categoria e lista bairros sem os pausados', () => {
    expect(contarPorCategoria(lista)).toEqual({ reformas: 2, casa: 1, moda: 1 });
    expect(bairrosDe(lista)).toEqual(['Centro', 'Zona 01']);
  });
});

describe('Serviços e Produtos', () => {
  it('serviço fica em Serviços; produto e comida caseira em Produtos', () => {
    expect(grupoDe('reformas')).toBe('servico');
    expect(grupoDe('pets')).toBe('servico');
    expect(grupoDe('animais')).toBe('produto');
    expect(grupoDe('comida')).toBe('produto');
    expect(categoriasDoGrupo('servico').map((c) => c.id)).toContain('fretes');
    expect(categoriasDoGrupo('produto').map((c) => c.id)).not.toContain('fretes');
  });

  it('banho e tosa é serviço (sem estado); animal à venda é produto (com estado)', () => {
    expect(exigeEstado('pets')).toBe(false);
    expect(rotuloTipo('venda', 'pets')).toBe('Oferece serviço');
    expect(exigeEstado('animais')).toBe(true);
  });

  it('filtra e conta pelo grupo', () => {
    expect(filtrarClassificados(lista, { grupo: 'servico' }).map((a) => a.id)).toEqual([
      'pintura',
      'procura',
    ]);
    expect(contarPorGrupo(lista)).toEqual({ servico: 2, produto: 2 });
  });
});

describe('proximidade pelo bairro', () => {
  const centros = {
    Centro: { latitude: -23.6599, longitude: -52.6051 },
    'Zona 01': { latitude: -23.6612, longitude: -52.6054 },
    'Zona 03': { latitude: -23.6703, longitude: -52.6089 },
  };
  const perto = { latitude: -23.6705, longitude: -52.609 };
  const anuncios = [
    base({ id: 'centro', bairro: 'Centro' }),
    base({ id: 'zona3', bairro: 'zona 03' }),
    base({ id: 'desconhecido', bairro: 'Sítio do Pica-pau' }),
  ];

  it('acha o bairro mais próximo da pessoa', () => {
    expect(bairroMaisProximo(perto, centros)).toBe('Zona 03');
  });

  it('ordena pelo mais perto, ignorando caixa; bairro desconhecido vai para o fim', () => {
    const r = ordenarPorProximidade(anuncios, perto, centros);
    expect(r.map((a) => a.id)).toEqual(['zona3', 'centro', 'desconhecido']);
    expect(r[0]!.km).toBeLessThan(0.1);
    expect(r[2]!.km).toBeNull();
  });

  it('com raio, só os que estão dentro dele', () => {
    expect(ordenarPorProximidade(anuncios, perto, centros, 0.5).map((a) => a.id)).toEqual(['zona3']);
  });
});
