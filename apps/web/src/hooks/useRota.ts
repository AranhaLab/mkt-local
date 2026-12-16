'use client';

import { useEffect, useState } from 'react';
import { lerRota, urlRota, type Rota } from '@/lib/regras/rota';
import type { Coordenadas } from '@/types/domain';

export type EstadoRota =
  { estado: 'ocioso' } | { estado: 'carregando' } | { estado: 'ok'; rota: Rota } | { estado: 'erro' };

// Mesma origem e destino não consultam o serviço de novo enquanto a página estiver aberta.
const cache = new Map<string, Rota>();

/**
 * Rota de carro entre a posição da pessoa e o destino (CLAUDE.md §13.23).
 * A posição só sai do aparelho para calcular a rota, depois que a pessoa toca em
 * "Usar minha localização"; sem posição, nada é consultado.
 */
export function useRota(origem?: Coordenadas, destino?: Coordenadas): EstadoRota {
  const url = origem && destino ? urlRota(origem, destino) : null;
  const [resultado, setResultado] = useState<{ url: string; estado: EstadoRota } | null>(null);

  useEffect(() => {
    if (!url || cache.has(url)) return;
    const controle = new AbortController();
    setResultado({ url, estado: { estado: 'carregando' } });
    fetch(url, { signal: controle.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const rota = lerRota(json);
        if (rota) cache.set(url, rota);
        setResultado({ url, estado: rota ? { estado: 'ok', rota } : { estado: 'erro' } });
      })
      .catch(() => {
        if (!controle.signal.aborted) setResultado({ url, estado: { estado: 'erro' } });
      });
    return () => controle.abort();
  }, [url]);

  if (!url) return { estado: 'ocioso' };
  const guardada = cache.get(url);
  if (guardada) return { estado: 'ok', rota: guardada };
  return resultado?.url === url ? resultado.estado : { estado: 'carregando' };
}
