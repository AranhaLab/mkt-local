import type { Coordenadas } from '@/types/domain';

export interface Estabelecimento {
  id: string;
  nome: string;
  atividade: string;
  termos?: string;
  endereco: string;
  coordenadas: Coordenadas;
  lojaId?: string;
}

export const CENTROS: Record<string, Coordenadas> = {
  cianorte: { latitude: -23.6599, longitude: -52.6051 },
  maringa: { latitude: -23.4205, longitude: -51.9331 },
};

// Exemplos fictícios para demonstrar serviços e comércio no mesmo mapa.
export const ESTABELECIMENTOS: Record<string, Estabelecimento[]> = {
  cianorte: [
    {
      id: 'oficina-centro',
      nome: 'Oficina Avenida',
      atividade: 'Oficina mecânica · revisão e elétrica',
      termos: 'mecânico carro automotivo',
      endereco: 'Zona 01, Cianorte',
      coordenadas: { latitude: -23.6612, longitude: -52.6054 },
    },
    {
      id: 'oficina-norte',
      nome: 'Auto Center Horizonte',
      atividade: 'Oficina mecânica · pneus e alinhamento',
      termos: 'mecânico carro automotivo',
      endereco: 'Jardim Universidade, Cianorte',
      coordenadas: { latitude: -23.6513, longitude: -52.6084 },
    },
    {
      id: 'oficina-sul',
      nome: 'Garagem Dois Irmãos',
      atividade: 'Oficina mecânica · freios e suspensão',
      termos: 'mecânico carro automotivo',
      endereco: 'Zona 03, Cianorte',
      coordenadas: { latitude: -23.6703, longitude: -52.6089 },
    },
    {
      id: 'vale-azul',
      lojaId: 'vale-azul',
      nome: 'Confecções Vale Azul',
      atividade: 'Moda e vestuário',
      endereco: 'Centro, Cianorte',
      coordenadas: { latitude: -23.6582, longitude: -52.6035 },
    },
    {
      id: 'bom-preco',
      lojaId: 'bom-preco',
      nome: 'Mercado Bom Preço',
      atividade: 'Mercado · hortifrúti e mercearia',
      endereco: 'Centro, Cianorte',
      coordenadas: { latitude: -23.6654, longitude: -52.6033 },
    },
    {
      id: 'pet-amigo',
      lojaId: 'pet-amigo',
      nome: 'Pet Amigo',
      atividade: 'Pet shop · banho e tosa',
      endereco: 'Centro, Cianorte',
      coordenadas: { latitude: -23.657, longitude: -52.6111 },
    },
  ],
};
