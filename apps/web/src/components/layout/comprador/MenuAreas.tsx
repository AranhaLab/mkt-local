'use client';

import Link from 'next/link';
import { Icone } from '@/components/ui/Icone';
import { useCaminho } from '@/hooks/useCaminho';

const AREAS = [
  { href: '/', icone: 'store', titulo: 'Marketplace' },
  { href: '/classificados', icone: 'tag', titulo: 'Classificados' },
  { href: '/perto', icone: 'pin', titulo: 'Perto de mim' },
] as const;

export function MenuAreas() {
  const caminho = useCaminho();
  const area = AREAS.find(({ href }) => href !== '/' && (caminho === href || caminho.startsWith(`${href}/`)));
  const ativo = area?.href ?? '/';
  const produtoAberto = caminho.startsWith('/p/');

  return (
    <nav
      aria-label="Áreas do marketplace"
      className={`fixed inset-x-3 bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[30rem] overflow-hidden rounded-xl bg-marinho-profundo shadow-2 lg:static lg:mx-0 lg:max-w-none lg:rounded-none lg:shadow-none ${produtoAberto ? 'hidden lg:block' : ''}`}
    >
      <div className="mx-auto grid max-w-[30rem] grid-cols-3 px-3 pb-2 lg:px-6 lg:pb-0 lg:pt-2">
        {AREAS.map(({ href, icone, titulo }) => (
          <Link
            key={href}
            href={href}
            aria-current={caminho === href ? 'page' : ativo === href ? 'true' : undefined}
            className={`relative inline-flex min-h-toque flex-col items-center justify-center gap-0.5 rounded-b-[16px] px-1 py-1 text-center text-xs font-semibold focus-visible:outline-offset-[-3px] lg:flex-row lg:gap-1.5 lg:rounded-b-none lg:rounded-t-[16px] lg:px-2 lg:py-0 lg:text-sm ${
              ativo === href
                ? 'aba-area-ativa z-10 bg-linho text-marinho'
                : 'text-sobre-marinho-forte hover:bg-branco/10 hover:text-branco focus-visible:outline-branco'
            }`}
          >
            <Icone nome={icone} tamanho="sm" />
            {titulo}
          </Link>
        ))}
      </div>
    </nav>
  );
}
