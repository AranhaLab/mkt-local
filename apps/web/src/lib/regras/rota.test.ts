import { describe, expect, it } from 'vitest';
import { formatarDuracao, iconeAtividade, lerRota, urlRota } from './rota';

describe('iconeAtividade', () => {
  it('escolhe o ícone pela atividade, sem acento e sem caixa', () => {
    expect(iconeAtividade('Oficina mecânica · revisão e elétrica')).toBe('chave');
    expect(iconeAtividade('Igreja Matriz')).toBe('igreja');
    expect(iconeAtividade('Mercado · hortifrúti e mercearia')).toBe('cart');
    expect(iconeAtividade('RESTAURANTE e pizzaria')).toBe('talheres');
    expect(iconeAtividade('Pet shop · banho e tosa')).toBe('paw');
    expect(iconeAtividade('Moda e vestuário')).toBe('shirt');
  });

  it('atividade desconhecida vira sacola (comércio)', () => {
    expect(iconeAtividade('Estabelecimento comercial')).toBe('bag');
  });
});

describe('urlRota', () => {
  it('monta a consulta de carro com longitude antes da latitude', () => {
    expect(
      urlRota({ latitude: -23.6513, longitude: -52.6084 }, { latitude: -23.6612, longitude: -52.6054 }),
    ).toBe(
      'https://router.project-osrm.org/route/v1/driving/-52.608400,-23.651300;-52.605400,-23.661200?overview=full&geometries=geojson',
    );
  });
});

describe('lerRota', () => {
  const valida = {
    code: 'Ok',
    routes: [
      {
        distance: 3240,
        duration: 425,
        geometry: {
          coordinates: [
            [-52.6084, -23.6513],
            [-52.607, -23.655],
            [-52.6054, -23.6612],
          ],
        },
      },
    ],
  };

  it('converte metros e segundos em km e minutos (arredondado para cima)', () => {
    const rota = lerRota(valida)!;
    expect(rota.distanciaKm).toBeCloseTo(3.24);
    expect(rota.minutos).toBe(8);
    expect(rota.pontos[0]).toEqual({ longitude: -52.6084, latitude: -23.6513 });
    expect(rota.pontos).toHaveLength(3);
  });

  it('resposta inesperada ou sem rota vira null', () => {
    expect(lerRota(null)).toBeNull();
    expect(lerRota({ code: 'NoRoute', routes: [] })).toBeNull();
    expect(lerRota({ code: 'Ok', routes: [{ distance: 'x', duration: 1 }] })).toBeNull();
    expect(
      lerRota({ code: 'Ok', routes: [{ distance: 1, duration: 1, geometry: { coordinates: [[0, 0]] } }] }),
    ).toBeNull();
    expect(
      lerRota({
        code: 'Ok',
        routes: [
          {
            distance: 1,
            duration: 1,
            geometry: {
              coordinates: [
                [0, 0],
                [500, 0],
              ],
            },
          },
        ],
      }),
    ).toBeNull();
  });

  it('trajeto curtíssimo mostra pelo menos 1 minuto', () => {
    expect(lerRota({ ...valida, routes: [{ ...valida.routes[0], duration: 5 }] })!.minutos).toBe(1);
  });
});

describe('formatarDuracao', () => {
  it('minutos e horas', () => {
    expect(formatarDuracao(8)).toBe('8 min');
    expect(formatarDuracao(60)).toBe('1 h');
    expect(formatarDuracao(85)).toBe('1 h 25 min');
  });
});
