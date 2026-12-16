import type { Metadata } from 'next';
import { ConteudoArea } from '@/components/layout/comprador/ConteudoArea';
import { PertoDeMim } from '@/components/localizacao/PertoDeMim';
import { api } from '@/lib/api';
import { ESTABELECIMENTOS } from '@/mocks/estabelecimentos';

export const metadata: Metadata = {
  title: 'Perto de mim',
  description: 'Encontre lojas e serviços na sua cidade e veja a distância até cada endereço.',
};

export default async function Perto({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { tenant } = await params;
  const { q } = await searchParams;
  return (
    <ConteudoArea>
      <PertoDeMim
        key={typeof q === 'string' ? q : ''}
        consulta={typeof q === 'string' ? q.slice(0, 100) : ''}
        exemplos={ESTABELECIMENTOS[tenant] ?? []}
        lojas={await api.lojas.listar(tenant)}
      />
    </ConteudoArea>
  );
}
