import type { ReactNode } from 'react';
import { Aviso } from '@/components/layout/comprador/Aviso';
import { BannerCookies } from '@/components/layout/comprador/BannerCookies';
import { Cabecalho } from '@/components/layout/comprador/Cabecalho';
import { Hidratar } from '@/components/layout/comprador/Hidratar';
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
      <Cabecalho tenant={tenant} categorias={categorias} letreiro={letreiro} />
      {/* overflow-x-clip: o banner da home vai de ponta a ponta sem criar rolagem lateral */}
      <main className="overflow-x-clip pb-bottom-nav lg:pb-0">
        <div className="mx-auto w-full max-w-container px-4">{children}</div>
      </main>
      <Rodape tenant={tenant} />
      <BannerCookies />
      <Sheets categorias={categorias} />
      <Aviso />
    </TenantProvider>
  );
}
