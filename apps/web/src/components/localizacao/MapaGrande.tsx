'use client';

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Icone } from '@/components/ui/Icone';
import { MapaLocal } from './MapaLocal';

/**
 * Mapa em tela cheia dentro da plataforma (CLAUDE.md §13.23): a pessoa vê o trajeto
 * grande e volta para a lista sem sair do site. Fecha com o botão, com Esc ou com
 * o voltar do teclado; o foco volta para quem abriu.
 */
export function MapaGrande({
  titulo,
  fechar,
  rodape,
  ...mapa
}: Omit<ComponentProps<typeof MapaLocal>, 'largura' | 'altura' | 'preencher'> & {
  titulo: string;
  fechar: () => void;
  rodape?: ReactNode;
}) {
  const area = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const [tamanho, setTamanho] = useState<{ largura: number; altura: number } | null>(null);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const rolagem = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    botao.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('keydown', tecla);
    return () => {
      document.body.style.overflow = rolagem;
      document.removeEventListener('keydown', tecla);
      anterior?.focus();
    };
  }, [fechar]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const medir = () =>
      setTamanho({
        largura: Math.max(280, Math.min(2048, Math.round(el.clientWidth))),
        // 24 px ficam para a linha de créditos do OpenStreetMap.
        altura: Math.max(240, Math.min(2048, Math.round(el.clientHeight) - 24)),
      });
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Mapa grande: ${titulo}`}
      className="fixed inset-0 z-[90] flex flex-col bg-linho"
    >
      <div className="flex items-center gap-3 bg-marinho px-3 py-2 text-branco sm:px-5">
        <button
          ref={botao}
          type="button"
          onClick={fechar}
          className="btn btn-sm min-h-toque border-0 bg-branco text-marinho hover:text-marinho"
        >
          <Icone nome="chevL" tamanho="sm" />
          Voltar para a lista
        </button>
        <b className="font-display min-w-0 truncate text-base">{titulo}</b>
      </div>
      <div ref={area} className="relative min-h-0 flex-1 overflow-hidden">
        {tamanho && (
          <div className="absolute inset-0">
            <MapaLocal {...mapa} largura={tamanho.largura} altura={tamanho.altura} preencher />
          </div>
        )}
      </div>
      {rodape && <div className="border-t border-borda bg-branco px-4 py-3 sm:px-5">{rodape}</div>}
    </div>
  );
}
