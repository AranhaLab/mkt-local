'use client';

import { useReducedMotion } from 'framer-motion';
import { useSyncExternalStore } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

function inscrever(atualizar: () => void) {
  const midia = window.matchMedia(CONSULTA);
  midia.addEventListener('change', atualizar);
  return () => midia.removeEventListener('change', atualizar);
}

const lerPreferencia = () => window.matchMedia(CONSULTA).matches;
const preferenciaServidor = () => null;

export function useMovimentoReduzido() {
  const reduzir = useReducedMotion();
  // A biblioteca lê a preferência inicial. A consulta também reage a alterações com a página aberta.
  const atual = useSyncExternalStore(inscrever, lerPreferencia, preferenciaServidor);
  return atual ?? reduzir ?? true;
}
