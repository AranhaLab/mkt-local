'use client';

import { useEffect } from 'react';
import { salvarPesquisaRecente } from '@/lib/pesquisaRecente';
import { useComprador } from '@/stores/comprador';

export function RegistrarPesquisa({ tenant, ids }: { tenant: string; ids: string[] }) {
  const permitido = useComprador((s) => s.hidratado && s.cookies === 'todos');

  useEffect(() => {
    if (permitido && ids.length) salvarPesquisaRecente(tenant, ids);
  }, [permitido, ids, tenant]);

  return null;
}
