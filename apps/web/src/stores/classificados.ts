'use client';

import { useCallback, useEffect, useState } from 'react';
import { normalizarClassificado, type Classificado } from '@/lib/regras/classificados';

/**
 * Classificados publicados no navegador (demonstração, CLAUDE.md §13.25), por cidade.
 * Mesma chave da primeira versão: anúncios antigos são convertidos ao carregar.
 * Com o back-end, vira GET/POST/PATCH/DELETE /v1/classificados e /v1/me/classificados.
 */
const chave = (cidade: string) => `ct-classificados-v1-${cidade}`;

export function carregarClassificados(cidade: string): Classificado[] {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(chave(cidade)) ?? '[]');
    return Array.isArray(salvo)
      ? salvo.map(normalizarClassificado).filter((a): a is Classificado => a !== null)
      : [];
  } catch {
    return [];
  }
}

/** Grava a lista; lança erro se o navegador recusar (ex.: armazenamento cheio por fotos). */
export function salvarClassificados(cidade: string, lista: Classificado[]) {
  localStorage.setItem(chave(cidade), JSON.stringify(lista));
  window.dispatchEvent(new Event('ct-classificados'));
}

/** Anúncios locais da cidade, atualizados quando outra aba ou tela altera a lista. */
export function useClassificadosLocais(cidade: string) {
  const [lista, setLista] = useState<Classificado[]>([]);
  const [carregado, setCarregado] = useState(false);
  useEffect(() => {
    const atualizar = () => {
      setLista(carregarClassificados(cidade));
      setCarregado(true);
    };
    atualizar();
    const porOutraAba = (e: StorageEvent) => {
      if (e.key === chave(cidade) || e.key === null) atualizar();
    };
    window.addEventListener('storage', porOutraAba);
    window.addEventListener('ct-classificados', atualizar);
    return () => {
      window.removeEventListener('storage', porOutraAba);
      window.removeEventListener('ct-classificados', atualizar);
    };
  }, [cidade]);

  const publicar = useCallback(
    (anuncio: Classificado) => salvarClassificados(cidade, [anuncio, ...carregarClassificados(cidade)]),
    [cidade],
  );
  const atualizar = useCallback(
    (id: string, mudancas: Partial<Classificado>) =>
      salvarClassificados(
        cidade,
        carregarClassificados(cidade).map((a) => (a.id === id ? { ...a, ...mudancas } : a)),
      ),
    [cidade],
  );
  const remover = useCallback(
    (id: string) =>
      salvarClassificados(
        cidade,
        carregarClassificados(cidade).filter((a) => a.id !== id),
      ),
    [cidade],
  );
  return { lista, carregado, publicar, atualizar, remover };
}
