import type { Classificado } from '@/lib/regras/classificados';

export const CLASSIFICADOS: Record<string, Classificado[]> = {
  cianorte: [
    {
      id: 'exemplo-tv',
      tipo: 'venda',
      titulo: 'Smart TV 43″',
      categoria: 'Eletrônicos',
      descricao: 'TV usada em bom estado, com controle remoto. Retirada combinada no Centro.',
      bairro: 'Centro',
      precoCentavos: 85000,
    },
    {
      id: 'exemplo-carro',
      tipo: 'procura',
      titulo: 'Procuro carro compacto usado',
      categoria: 'Veículos',
      descricao:
        'Busco carro compacto para uso diário, com documentação em dia. Avalio propostas de Cianorte.',
      bairro: 'Zona 03',
      precoCentavos: 3800000,
    },
    {
      id: 'exemplo-computador',
      tipo: 'procura',
      titulo: 'Procuro computador para estudar',
      categoria: 'Eletrônicos',
      descricao:
        'Pode ser notebook ou desktop. Preciso de um computador em bom estado para aulas e trabalhos.',
      bairro: 'Jardim Universidade',
      precoCentavos: 160000,
    },
    {
      id: 'exemplo-poltrona',
      tipo: 'venda',
      titulo: 'Poltrona de leitura',
      categoria: 'Casa e móveis',
      descricao: 'Poltrona usada, com estofado conservado. Medidas e retirada a combinar.',
      bairro: 'Zona 02',
      precoCentavos: 32000,
      foto: '/produtos/p14-1.webp',
    },
  ],
};
