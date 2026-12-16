'use client';

import Link from 'next/link';
import { Icone } from '@/components/ui/Icone';
import { useCaminho } from '@/hooks/useCaminho';

const AREAS = [
  { href: '/', icone: 'store', titulo: 'Marketplace' },
  { href: '/classificados', icone: 'tag', titulo: 'Classificados' },
  { href: '/perto', icone: 'pin', titulo: 'Perto de mim' },
] as const;

/**
 * Áreas do marketplace (CLAUDE.md §5.1 e §13.23). No celular, barra fixa colada no rodapé da
 * tela, de ponta a ponta: o conteúdo se esmaece ao passar por trás dela e a aba ativa se
 * une à página acima, o mesmo efeito das abas sob o cabeçalho no computador.
 */
export function MenuAreas() {
  const caminho = useCaminho();
  const area = AREAS.find(({ href }) => href !== '/' && (caminho === href || caminho.startsWith(`${href}/`)));
  const ativo = area?.href ?? '/';
  const produtoAberto = caminho.startsWith('/p/');

  return (
    <nav
      aria-label="Áreas do marketplace"
      className={`fixed inset-x-0 bottom-0 z-40 bg-marinho-profundo pb-[env(safe-area-inset-bottom)] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-7 before:bg-gradient-to-b before:from-linho/0 before:to-linho before:content-[''] lg:static lg:pb-0 lg:before:hidden ${produtoAberto ? 'hidden lg:block' : ''}`}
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
