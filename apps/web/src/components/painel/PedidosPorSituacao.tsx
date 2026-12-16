import type { PedidoLojista, StatusSubpedido } from '@/types/domain';
import { BarraAnimada, NumeroAnimado } from './IndicadoresAnimados';

const SITUACOES: Array<{ rotulo: string; estados: StatusSubpedido[] }> = [
  { rotulo: 'Aguardando pagamento', estados: ['realizado'] },
  { rotulo: 'A separar', estados: ['pagamento_confirmado', 'em_separacao'] },
  { rotulo: 'Envio e retirada', estados: ['pronto_envio', 'saiu_entrega', 'pronto_retirada'] },
  { rotulo: 'Concluídos', estados: ['entregue', 'retirado'] },
  { rotulo: 'Cancelados', estados: ['cancelado'] },
];

export function PedidosPorSituacao({ pedidos }: { pedidos: PedidoLojista[] }) {
  return (
    <section aria-labelledby="pedidos-por-situacao" className="card flex flex-col gap-3">
      <h2 id="pedidos-por-situacao">Pedidos por situação</h2>
      {pedidos.length > 0 ? (
        <ul className="grid gap-3">
          {SITUACOES.map(({ rotulo, estados }) => {
            const total = pedidos.filter(({ status }) => estados.includes(status)).length;

            return (
              <li key={rotulo} className="grid gap-1.5">
                <div className="flex justify-between gap-2 text-sm">
                  <span>{rotulo}</span>
                  <NumeroAnimado valor={total} className="font-semibold text-marinho" />
                </div>
                <BarraAnimada proporcao={total / pedidos.length} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-grafite-2">Os primeiros pedidos da loja vão aparecer aqui.</p>
      )}
    </section>
  );
}
