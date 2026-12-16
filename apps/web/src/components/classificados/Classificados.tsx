'use client';

import Link from 'next/link';
import { Fragment, useEffect, useState } from 'react';
import { FaixaAnuncio } from '@/components/anuncios/FaixaAnuncio';
import { useTenant } from '@/components/providers/TenantProvider';
import { CabecalhoPagina, CaixaVazia } from '@/components/ui/Basicos';
import { Icone } from '@/components/ui/Icone';
import {
  CATEGORIAS_CLASSIFICADOS,
  ESTADOS_ITEM,
  bairrosDe,
  contarPorCategoria,
  filtrarClassificados,
  type Classificado,
  type EstadoItem,
  type FiltrosClassificados,
  type TipoClassificado,
} from '@/lib/regras/classificados';
import { paraCentavos } from '@/lib/regras/dinheiro';
import { linkEntrar } from '@/lib/regras/redirecionamento';
import { useClassificadosLocais } from '@/stores/classificados';
import { useComprador } from '@/stores/comprador';
import type { CriativoAnuncio } from '@/types/domain';
import { CartaoClassificado } from './CartaoClassificado';
import { FormClassificado } from './FormClassificado';

/** Depois de quantos anúncios entra a faixa CL2 (CLAUDE.md §13.25). */
const POSICAO_BANNER_MEIO = 6;

/**
 * Classificados (CLAUDE.md §13.25): anúncios gratuitos de pessoas comuns, de produto ou
 * serviço. Filtros no menu lateral (computador) ou em painel recolhível (celular).
 * Publicar exige conta de usuário (não precisa ser lojista).
 */
export function Classificados({
  exemplos,
  consulta,
  categoriaInicial,
  abrirFormulario,
  anuncios,
}: {
  exemplos: Classificado[];
  consulta: string;
  categoriaInicial: string;
  abrirFormulario: boolean;
  anuncios: CriativoAnuncio[];
}) {
  const tenant = useTenant();
  const usuario = useComprador((s) => (s.hidratado ? s.usuario : null));
  const hidratado = useComprador((s) => s.hidratado);
  const { lista: locais, publicar } = useClassificadosLocais(tenant.slug);
  const [filtros, setFiltros] = useState<FiltrosClassificados>({
    termo: consulta,
    categoriaId: CATEGORIAS_CLASSIFICADOS.some((c) => c.id === categoriaInicial)
      ? categoriaInicial
      : undefined,
  });
  const [precos, setPrecos] = useState({ min: '', max: '' });
  const [formulario, setFormulario] = useState(false);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [aviso, setAviso] = useState('');

  // Volta do login com ?anunciar=1: abre o formulário direto.
  useEffect(() => {
    if (abrirFormulario && usuario) setFormulario(true);
  }, [abrirFormulario, usuario]);

  const todos = [...locais, ...exemplos];
  const lista = filtrarClassificados(todos, filtros);
  const contagem = contarPorCategoria(todos);
  const bairros = bairrosDe(todos);
  const ativos = [
    filtros.categoriaId,
    filtros.tipo,
    filtros.estado,
    filtros.bairro,
    filtros.precoMin,
    filtros.precoMax,
  ].filter((v) => v !== undefined).length;
  const mudar = (m: Partial<FiltrosClassificados>) => setFiltros((f) => ({ ...f, ...m }));
  const aplicarPreco = (campo: 'min' | 'max', texto: string) => {
    setPrecos((p) => ({ ...p, [campo]: texto }));
    const centavos = texto.trim() ? paraCentavos(texto) : null;
    mudar(campo === 'min' ? { precoMin: centavos ?? undefined } : { precoMax: centavos ?? undefined });
  };
  const limpar = () => {
    setFiltros({ termo: filtros.termo });
    setPrecos({ min: '', max: '' });
  };

  const bannerTopo = anuncios.find((a) => a.vaga === 'CL1');
  const bannerMeio = anuncios.find((a) => a.vaga === 'CL2');

  const botaoAnunciar = usuario ? (
    <button
      type="button"
      className="btn btn-primary"
      aria-expanded={formulario}
      onClick={() => {
        setFormulario(!formulario);
        setAviso('');
      }}
    >
      <Icone nome={formulario ? 'x' : 'plus'} tamanho="sm" />
      {formulario ? 'Fechar formulário' : 'Anunciar grátis'}
    </button>
  ) : (
    <Link href={linkEntrar('/classificados?anunciar=1')} className="btn btn-primary">
      <Icone nome="plus" tamanho="sm" />
      Anunciar grátis
    </Link>
  );

  const painelFiltros = (
    <div className="flex flex-col gap-5">
      <nav aria-label="Categorias dos classificados">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-[.06em] text-grafite-2">Categorias</h2>
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          <li>
            <button
              type="button"
              aria-pressed={!filtros.categoriaId}
              onClick={() => mudar({ categoriaId: undefined })}
              className={`flex min-h-toque w-full items-center gap-2.5 rounded-[12px] px-2.5 text-left text-sm ${!filtros.categoriaId ? 'bg-marinho font-semibold text-branco' : 'text-grafite hover:bg-neutro-100'}`}
            >
              <Icone nome="grid" tamanho="sm" />
              <span className="flex-1">Todas</span>
              <span className="text-xs opacity-80">{todos.filter((a) => !a.pausado).length}</span>
            </button>
          </li>
          {CATEGORIAS_CLASSIFICADOS.map((c) => {
            const on = filtros.categoriaId === c.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => mudar({ categoriaId: on ? undefined : c.id })}
                  className={`flex min-h-toque w-full items-center gap-2.5 rounded-[12px] px-2.5 text-left text-sm ${on ? 'bg-marinho font-semibold text-branco' : 'text-grafite hover:bg-neutro-100'}`}
                >
                  <Icone nome={c.icone} tamanho="sm" />
                  <span className="flex-1">{c.nome}</span>
                  <span className="text-xs opacity-80">{contagem[c.id] ?? 0}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-bold uppercase tracking-[.06em] text-grafite-2">
          Negociação
        </legend>
        {(
          [
            [undefined, 'Todos'],
            ['venda', 'Ofertas e vendas'],
            ['procura', 'Procura-se'],
          ] as Array<[TipoClassificado | undefined, string]>
        ).map(([valor, rotulo]) => (
          <label key={rotulo} className="flex min-h-toque items-center gap-2 text-sm">
            <input
              type="radio"
              name="filtro-tipo"
              checked={filtros.tipo === valor}
              onChange={() => mudar({ tipo: valor })}
            />
            {rotulo}
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-bold uppercase tracking-[.06em] text-grafite-2">
          Estado do item
        </legend>
        {(
          [
            [undefined, 'Qualquer'],
            ...(Object.entries(ESTADOS_ITEM) as Array<[EstadoItem, string]>),
          ] as Array<[EstadoItem | undefined, string]>
        ).map(([valor, rotulo]) => (
          <label key={rotulo} className="flex min-h-toque items-center gap-2 text-sm">
            <input
              type="radio"
              name="filtro-estado"
              checked={filtros.estado === valor}
              onChange={() => mudar({ estado: valor })}
            />
            {rotulo}
          </label>
        ))}
      </fieldset>
      <div className="campo">
        <label
          htmlFor="filtro-bairro"
          className="text-sm font-bold uppercase tracking-[.06em] text-grafite-2"
        >
          Bairro
        </label>
        <select
          id="filtro-bairro"
          className="input"
          value={filtros.bairro ?? ''}
          onChange={(e) => mudar({ bairro: e.target.value || undefined })}
        >
          <option value="">Todos os bairros</option>
          {bairros.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-bold uppercase tracking-[.06em] text-grafite-2">
          Valor (R$)
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <label className="campo text-sm">
            Mínimo
            <input
              className="input"
              inputMode="decimal"
              value={precos.min}
              onChange={(e) => aplicarPreco('min', e.target.value)}
            />
          </label>
          <label className="campo text-sm">
            Máximo
            <input
              className="input"
              inputMode="decimal"
              value={precos.max}
              onChange={(e) => aplicarPreco('max', e.target.value)}
            />
          </label>
        </div>
      </fieldset>
      {ativos > 0 && (
        <button type="button" className="btn btn-ghost btn-sm min-h-toque" onClick={limpar}>
          Limpar filtros
        </button>
      )}
    </div>
  );

  return (
    <>
      <CabecalhoPagina titulo="Classificados" acao={botaoAnunciar} />
      <p className="mt-2 max-w-3xl text-grafite-2">
        Produtos e serviços de pessoas de {tenant.nome}: pintura, pedreiro, diarista, bolos, aulas, usados e
        muito mais. Anunciar é grátis; a negociação é direto com quem anunciou.
      </p>
      {hidratado && !usuario && (
        <p className="mt-1 text-sm text-grafite-2">
          Para anunciar, <Link href={linkEntrar('/classificados?anunciar=1')}>entre ou crie sua conta</Link>.
          Não precisa ser lojista.
        </p>
      )}
      <p role="status" className="my-2 text-sm font-semibold text-verde-texto">
        {aviso}
      </p>
      {formulario && usuario && (
        <FormClassificado
          autorId={usuario.id}
          contatoPadrao={usuario.celular}
          publicar={(anuncio) => {
            publicar(anuncio);
            setFormulario(false);
            setAviso('Anúncio publicado. Você pode editar ou pausar em Conta › Meus anúncios.');
          }}
          cancelar={() => setFormulario(false)}
        />
      )}

      {bannerTopo && (
        <div className="my-4">
          <FaixaAnuncio anuncio={bannerTopo} />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="campo min-w-0 flex-[1_1_240px] lg:max-w-[560px]">
          <label htmlFor="classificado-busca">Buscar nos classificados</label>
          <input
            id="classificado-busca"
            type="search"
            className="input"
            value={filtros.termo ?? ''}
            maxLength={100}
            placeholder="Ex.: pintor, bolo, bicicleta"
            onChange={(e) => mudar({ termo: e.target.value })}
          />
        </div>
        <button
          type="button"
          className="btn btn-ghost min-h-toque lg:hidden"
          aria-expanded={filtrosAbertos}
          aria-controls="filtros-classificados"
          onClick={() => setFiltrosAbertos(!filtrosAbertos)}
        >
          <Icone nome="filter" tamanho="sm" />
          Filtros{ativos > 0 ? ` (${ativos})` : ''}
        </button>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Um painel só: menu lateral fixo no computador; no celular abre pelo botão "Filtros". */}
        <aside
          id="filtros-classificados"
          aria-label="Filtros de classificados"
          className={`${filtrosAbertos ? 'block' : 'hidden'} self-start lg:sticky lg:top-24 lg:block`}
        >
          <div className="card">{painelFiltros}</div>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <p className="m-0 text-sm text-grafite-2" aria-live="polite">
            {lista.length} {lista.length === 1 ? 'anúncio' : 'anúncios'}
          </p>

          {lista.length ? (
            <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 2xl:grid-cols-3">
              {lista.map((a, i) => (
                <Fragment key={a.id}>
                  {i === POSICAO_BANNER_MEIO && bannerMeio && (
                    <li className="sm:col-span-2 2xl:col-span-3">
                      <FaixaAnuncio anuncio={bannerMeio} />
                    </li>
                  )}
                  <li>
                    <CartaoClassificado anuncio={a} meu={!!usuario && a.autorId === usuario.id} />
                  </li>
                </Fragment>
              ))}
            </ul>
          ) : (
            <CaixaVazia
              icone="tag"
              titulo="Nenhum anúncio encontrado"
              texto="Mude os filtros ou publique o primeiro anúncio desta busca."
            />
          )}
        </div>
      </div>
    </>
  );
}
