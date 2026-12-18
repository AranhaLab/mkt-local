import type { ReactNode } from 'react';
import { Aviso } from '@/components/layout/comprador/Aviso';
import { Cabecalho } from '@/components/layout/comprador/Cabecalho';
import { Hidratar } from '@/components/layout/comprador/Hidratar';
import { MolduraComprador } from '@/components/layout/comprador/MolduraComprador';
import { Rodape } from '@/components/layout/comprador/Rodape';
import { Sheets } from '@/components/layout/comprador/Sheets';
import { TenantProvider } from '@/components/providers/TenantProvider';
import { api } from '@/lib/api';
import { getTenant } from '@/lib/tenant';

/**
 * Layout do comprador (protótipo: shopLayout). Partes estáticas renderizam no
 * servidor; CEP, sacola, sessão, cookies e modais são ilhas de cliente.
 */
export default async function CompradorLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const [tenant, categorias, letreiro] = await Promise.all([
    getTenant(slug),
    api.categorias.listar(slug),
    api.vitrine.letreiro(slug),
  ]);

  return (
    <TenantProvider tenant={tenant}>
      <Hidratar />
      <MolduraComprador
        cabecalho={<Cabecalho tenant={tenant} categorias={categorias} letreiro={letreiro} />}
        rodape={<Rodape tenant={tenant} />}
      >
        {children}
      </MolduraComprador>
      <Sheets categorias={categorias} />
      <Aviso />
    </TenantProvider>
  );
}
