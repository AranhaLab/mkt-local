import type { Metadata } from 'next';
import { Classificados } from '@/components/classificados/Classificados';
import { ConteudoArea } from '@/components/layout/comprador/ConteudoArea';
import { CLASSIFICADOS } from '@/mocks/classificados';

export const metadata: Metadata = {
  title: 'Classificados',
  description: 'Anuncie grátis e encontre pessoas da sua cidade interessadas em comprar ou vender.',
};

export default async function PaginaClassificados({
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
      <Classificados
        key={typeof q === 'string' ? q : ''}
        exemplos={CLASSIFICADOS[tenant] ?? []}
        consulta={typeof q === 'string' ? q.slice(0, 100) : ''}
      />
    </ConteudoArea>
  );
}
