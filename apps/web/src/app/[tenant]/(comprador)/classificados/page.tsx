import type { Metadata } from 'next';
import { Classificados } from '@/components/classificados/Classificados';
import { ConteudoArea } from '@/components/layout/comprador/ConteudoArea';
import { api } from '@/lib/api';
import { CLASSIFICADOS } from '@/mocks/classificados';

export const metadata: Metadata = {
  title: 'Classificados',
  description:
    'Anuncie grátis produtos e serviços e encontre pessoas da sua cidade: pintura, pedreiro, diarista, bolos, usados e mais.',
};

const texto = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '');

export default async function PaginaClassificados({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ q?: string | string[]; cat?: string | string[]; anunciar?: string | string[] }>;
}) {
  const { tenant } = await params;
  const { q, cat, anunciar } = await searchParams;
  return (
    <ConteudoArea>
      <Classificados
        key={`${texto(q)}|${texto(cat)}`}
        exemplos={CLASSIFICADOS[tenant] ?? []}
        consulta={texto(q).slice(0, 100)}
        categoriaInicial={texto(cat)}
        abrirFormulario={texto(anunciar) === '1'}
        anuncios={await api.vitrine.classificados(tenant)}
      />
    </ConteudoArea>
  );
}
