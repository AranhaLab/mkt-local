'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Marca } from '@/components/marca/Marca';
import { useTenant } from '@/components/providers/TenantProvider';
import { Icone } from '@/components/ui/Icone';
import { useCaminho } from '@/hooks/useCaminho';
import { BannerCookies } from './BannerCookies';

export function MolduraComprador({
  cabecalho,
  rodape,
  children,
}: {
  cabecalho: ReactNode;
  rodape: ReactNode;
  children: ReactNode;
}) {
  const tenant = useTenant();
  const checkout = useCaminho() === '/checkout';

  return (
    <>
      {checkout ? (
        <header className="border-b border-borda bg-branco">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link
              href="/"
              aria-label={`${tenant.marca} — início`}
              className="inline-flex min-h-toque items-center"
            >
              <Marca nome={tenant.logo.nome} etiqueta={tenant.logo.etiqueta} escura />
            </Link>
            <Link
              href="/sacola"
              className="inline-flex min-h-toque items-center gap-2 rounded-lg px-2 text-sm font-semibold"
            >
              <Icone nome="bag" tamanho="sm" />
              Voltar à sacola
            </Link>
          </div>
        </header>
      ) : (
        cabecalho
      )}
      <BannerCookies emFluxo={checkout} />
      {/* O banner da home usa a largura da tela. O checkout preserva o sobe e desce do resumo. */}
      <main className={checkout ? 'min-h-[70vh] bg-branco pb-10' : 'overflow-x-clip pb-bottom-nav lg:pb-0'}>
        <div
          className={
            checkout ? 'mx-auto w-full max-w-6xl px-4 sm:px-6' : 'mx-auto w-full max-w-container px-4'
          }
        >
          {children}
        </div>
      </main>
      {!checkout && rodape}
    </>
  );
}
