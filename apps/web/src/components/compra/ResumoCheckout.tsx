import type { GrupoLoja } from '@/hooks/useSacolaDetalhada';
import { ArteProduto, capaDe } from '@/components/vitrine/ArteProduto';
import { reais } from '@/lib/regras/dinheiro';

export function ResumoCheckout({
  grupos,
  subtotal,
  frete,
  atende,
}: {
  grupos: GrupoLoja[];
  subtotal: number;
  frete: number | null;
  atende: boolean;
}) {
  const total = subtotal + (frete ?? 0);

  return (
    <aside
      aria-labelledby="checkout-resumo"
      className="rounded-xl border border-borda bg-linho p-4 sm:p-5 lg:sticky lg:top-5"
    >
      <h2 id="checkout-resumo" className="mb-4">
        Resumo do pedido
      </h2>
      <ul className="m-0 flex max-h-52 list-none flex-col gap-3.5 overflow-y-auto p-0 lg:max-h-[45vh]">
        {grupos.flatMap((grupo) =>
          grupo.linhas.map((linha) => (
            <li key={linha.item.chave} className="flex items-center gap-3">
              <div className="relative shrink-0 pt-1">
                <ArteProduto
                  categoria={linha.categoria}
                  src={capaDe(linha.produto.midias)}
                  className="!aspect-square h-12 w-12 rounded-lg border border-borda sm:h-14 sm:w-14"
                  sizes="56px"
                />
                <span className="absolute -right-1 top-0 min-w-5 rounded-full bg-marinho px-1 text-center text-xs font-semibold leading-5 text-branco">
                  <span className="sr-only">Quantidade: </span>
                  {linha.item.quantidade}
                </span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col text-sm">
                <span className="break-words font-semibold">{linha.produto.nome}</span>
                <span className="text-xs text-grafite-2">
                  {grupo.loja.nome}
                  {linha.item.opcao && ` · ${linha.item.opcao}`}
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap text-sm font-semibold">
                {reais(linha.precoUnitario * linha.item.quantidade)}
              </span>
            </li>
          )),
        )}
      </ul>
      <div className="mt-4 flex flex-col gap-2 border-t border-borda pt-3" aria-live="polite">
        <div className="linha-resumo">
          <span>Subtotal</span>
          <span>{reais(subtotal)}</span>
        </div>
        <div className="linha-resumo gap-2">
          <span>Frete</span>
          <span className="text-right">
            {frete === null
              ? atende
                ? 'Informe o endereço de entrega'
                : 'Indisponível para este CEP'
              : frete
                ? reais(frete)
                : 'Grátis'}
          </span>
        </div>
        <div className="total-resumo">
          <span>{frete === null ? 'Total estimado' : 'Total'}</span>
          <span>{reais(total)}</span>
        </div>
      </div>
    </aside>
  );
}
