'use client';

import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { reais } from '@/lib/regras/dinheiro';

const INTEIRO = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

function useValorAnimado(valor: number, visivel: boolean, reduzir: boolean) {
  const atual = useMotionValue(0);

  useEffect(() => {
    if (reduzir) {
      atual.set(valor);
      return;
    }
    if (!visivel || atual.get() === valor) return;

    const movimento = animate(atual, valor, { duration: 0.42, ease: 'easeOut' });
    return () => movimento.stop();
  }, [atual, reduzir, valor, visivel]);

  return atual;
}

export function NumeroAnimado({
  valor,
  formato = 'inteiro',
  className,
}: {
  valor: number;
  formato?: 'inteiro' | 'moeda' | 'desconto';
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const visivel = useInView(ref, { once: true });
  const reduzir = useMovimentoReduzido();
  const atual = useValorAnimado(valor, visivel, reduzir);
  const formatar = (n: number) => {
    if (formato === 'inteiro') return INTEIRO.format(n);
    return `${formato === 'desconto' ? '− ' : ''}${reais(Math.round(n))}`;
  };
  const texto = useTransform(atual, formatar);
  const final = formatar(valor);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {visivel && !reduzir ? (
        <>
          <motion.span aria-hidden="true">{texto}</motion.span>
          <span className="sr-only">{final}</span>
        </>
      ) : (
        final
      )}
    </span>
  );
}

export function BarraAnimada({ proporcao }: { proporcao: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visivel = useInView(ref, { once: true });
  const reduzir = useMovimentoReduzido();
  const atual = useValorAnimado(proporcao, visivel, reduzir);

  return (
    <div ref={ref} className="h-2.5 rounded-full bg-neutro-150" aria-hidden="true">
      <motion.div
        className="h-full w-full origin-left rounded-full bg-marinho-2"
        style={{ scaleX: reduzir ? proporcao : atual }}
      />
    </div>
  );
}
