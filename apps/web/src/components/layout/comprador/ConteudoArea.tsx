'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';

export function ConteudoArea({ children }: { children: ReactNode }) {
  const inicio = useRef<HTMLDivElement>(null);
  const visivel = useInView(inicio, { once: true });
  const reduzir = useMovimentoReduzido();

  return (
    <div ref={inicio} className="flow-root [--entrada-area-y:6px] lg:[--entrada-area-y:-6px]">
      <motion.div
        initial={false}
        animate={
          visivel && !reduzir
            ? { y: ['var(--entrada-area-y)', '0px'], opacity: [0.94, 1] }
            : { y: 0, opacity: 1 }
        }
        transition={{ duration: reduzir ? 0 : 0.22, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
