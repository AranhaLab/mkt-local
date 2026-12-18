'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useTenant } from '@/components/providers/TenantProvider';
import { api } from '@/lib/api';
import {
  chavePesquisaRecente,
  idsPesquisaRecente,
  lerPesquisaRecente,
  limparPesquisaRecente,
} from '@/lib/pesquisaRecente';
import { montarItens, type ItemVitrine } from '@/lib/vitrine';
import { useComprador } from '@/stores/comprador';
import { CabecalhoSecao } from './CabecalhoSecao';
import { Carrossel } from './Carrossel';
import { CartaoProduto } from './CartaoProduto';

const LIMITE_SUGESTOES = 8;

export function SugestoesDaPesquisa({
  local,
  categoriasDaSacola = [],
}: {
  local: 'home' | 'sacola';
  categoriasDaSacola?: string[];
}) {
  const { slug } = useTenant();
  const permitido = useComprador((s) => s.hidratado && s.cookies === 'todos');
  const itensNaSacola = useComprador((s) => s.itens);
  const pedidos = useComprador((s) => s.pedidos);

  const acompanharPesquisa = useCallback(
    (atualizar: () => void) => {
      const sincronizar = (e: StorageEvent) => {
        if (e.key === null || e.key === chavePesquisaRecente(slug)) atualizar();
      };
      window.addEventListener('storage', sincronizar);
      return () => window.removeEventListener('storage', sincronizar);
    },
    [slug],
  );
  const lerHistorico = () => (permitido ? lerPesquisaRecente(slug) : null);
  const historico = useSyncExternalStore(acompanharPesquisa, lerHistorico, () => null);
  const categorias = local === 'sacola' ? [...new Set(categoriasDaSacola)].sort().join(',') : '';
  const chaveConsulta = JSON.stringify([slug, historico, categorias]);
  const [dados, setDados] = useState<{ chave: string; itens: ItemVitrine[] }>();

  useEffect(() => {
    if (!permitido || (!historico && !categorias)) return;
    const ids = idsPesquisaRecente(historico);
    const categoriasDoContexto = categorias ? categorias.split(',') : [];
    let vigente = true;

    Promise.all([
      ids.length ? api.produtos.porIds(slug, ids) : [],
      Promise.all(categoriasDoContexto.map((cat) => api.produtos.buscar(slug, { cat }))),
      api.lojas.listar(slug),
      api.categorias.listar(slug),
    ])
      .then(([pesquisados, relacionados, lojas, categoriasDisponiveis]) => {
        if (!vigente) return;
        const porId = new Map(pesquisados.map((produto) => [produto.id, produto]));
        const ordenados = [
          ...ids.flatMap((id) => {
            const produto = porId.get(id);
            return produto ? [produto] : [];
          }),
          ...relacionados.flat(),
        ];
        setDados({ chave: chaveConsulta, itens: montarItens(ordenados, lojas, categoriasDisponiveis) });
      })
      .catch(() => {
        if (vigente) setDados({ chave: chaveConsulta, itens: [] });
      });

    return () => {
      vigente = false;
    };
  }, [permitido, historico, categorias, chaveConsulta, slug]);

  if (!permitido || (!historico && !categorias) || dados?.chave !== chaveConsulta) return null;

  const exibidos = new Set(
    itensNaSacola.flatMap((item) => [
      item.produtoId,
      ...(item.composicao ?? []).map((componente) => componente.produtoId),
    ]),
  );
  for (const pedido of pedidos) {
    if (!pedido.pago) continue;
    for (const subpedido of pedido.subpedidos) {
      if (subpedido.status !== 'cancelado') {
        for (const item of subpedido.itens) exibidos.add(item.produtoId);
      }
    }
  }
  const itens = dados.itens
    .filter(({ produto }) => {
      if (exibidos.has(produto.id) || produto.disponibilidade === 'indisponivel') return false;
      exibidos.add(produto.id);
      return true;
    })
    .slice(0, LIMITE_SUGESTOES);

  if (!historico && !itens.length) return null;

  const id = `sugestoes-pesquisa-${local}`;
  const titulo = local === 'sacola' ? 'Sugestões para você' : 'Das suas buscas recentes';

  return (
    <section className="my-[26px]" aria-labelledby={`h-${id}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <CabecalhoSecao id={id} titulo={titulo} icone="search" />
        {historico && (
          <button
            type="button"
            className="btn btn-ghost btn-sm mb-3"
            onClick={() => limparPesquisaRecente(slug)}
          >
            Limpar buscas recentes
          </button>
        )}
      </div>
      {itens.length ? (
        <Carrossel rotulo={titulo}>
          {itens.map((item) => (
            <CartaoProduto key={item.produto.id} item={item} />
          ))}
        </Carrossel>
      ) : (
        <p className="m-0 text-sm text-grafite-2">Nenhuma sugestão disponível para as buscas recentes.</p>
      )}
    </section>
  );
}
