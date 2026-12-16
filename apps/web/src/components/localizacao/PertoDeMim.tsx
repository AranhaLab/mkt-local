'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTenant } from '@/components/providers/TenantProvider';
import { CabecalhoPagina, CaixaVazia } from '@/components/ui/Basicos';
import { Icone } from '@/components/ui/Icone';
import { usePosicaoAtual } from '@/hooks/usePosicaoAtual';
import { distanciaEmKm, procurarTexto } from '@/lib/regras/localizacao';
import { CENTROS, type Estabelecimento } from '@/mocks/estabelecimentos';
import { useAdmin } from '@/stores/admin';
import { usePainel } from '@/stores/painel';
import type { Coordenadas, Loja } from '@/types/domain';
import { MapaLocal } from './MapaLocal';

const KM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

export function PertoDeMim({
  exemplos,
  lojas,
  consulta,
}: {
  exemplos: Estabelecimento[];
  lojas: Loja[];
  consulta: string;
}) {
  const tenant = useTenant();
  const cadastro = usePainel((s) => s.cadastro);
  const filiais = usePainel((s) => s.filiais);
  const publicada = usePainel((s) => s.status === 'aprovada' && s.visivel);
  const idPainel = usePainel((s) => s.lojaId);
  const statusLojas = useAdmin((s) => s.statusLojas);
  const [termo, setTermo] = useState(consulta);
  const [origem, setOrigem] = useState<Coordenadas>();
  const [escolhido, selecionar] = useState<string>();
  const { localizar, buscando, erro } = usePosicaoAtual();

  useEffect(() => {
    if (!usePainel.persist.hasHydrated()) void usePainel.persist.rehydrate();
    if (!useAdmin.persist.hasHydrated()) void useAdmin.persist.rehydrate();
  }, []);

  const unidade = cadastro?.unidade;
  const ponto = unidade?.pontoMapa;
  const mesmaLoja = lojas.find((loja) => loja.id === idPainel && loja.cnpj === cadastro?.empresa.cnpj);
  const base: Array<Estabelecimento & { exemplo?: boolean }> = exemplos
    .filter((e) => {
      if (!e.lojaId) return true;
      if (e.lojaId === idPainel && (!cadastro || mesmaLoja)) return publicada;
      return (statusLojas[e.lojaId] ?? 'aprovada') === 'aprovada';
    })
    .map((e) => ({ ...e, exemplo: true }));
  if (
    cadastro &&
    unidade?.rua.trim() &&
    unidade.numero.trim() &&
    unidade.bairro.trim() &&
    ponto?.tenant === tenant.slug &&
    publicada
  ) {
    const local: Estabelecimento = {
      id: mesmaLoja?.id ?? 'unidade-cadastrada',
      nome: cadastro.empresa.fantasia,
      atividade: unidade.atividade?.trim() || 'Estabelecimento comercial',
      endereco: [unidade.rua, unidade.numero, unidade.bairro, tenant.nome].filter(Boolean).join(', '),
      coordenadas: ponto.coordenadas,
      lojaId: mesmaLoja?.id,
    };
    const indice = base.findIndex((e) => e.id === local.id);
    if (indice >= 0) base[indice] = local;
    else base.push(local);
  }
  if (publicada) {
    for (const filial of filiais) {
      if (filial.status !== 'aprovada' || filial.pontoMapa?.tenant !== tenant.slug) continue;
      base.push({
        id: `filial-${filial.id}`,
        nome: filial.nome,
        atividade: filial.atividade?.trim() || unidade?.atividade?.trim() || 'Estabelecimento comercial',
        endereco: [filial.endereco, filial.bairro, tenant.nome].join(', '),
        coordenadas: filial.pontoMapa.coordenadas,
      });
    }
  }
  const resultados = base
    .filter((e) => procurarTexto(termo, `${e.nome} ${e.atividade} ${e.endereco} ${e.termos ?? ''}`))
    .map((e) => ({ ...e, km: origem ? distanciaEmKm(origem, e.coordenadas) : null }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  const selecionado = resultados.find((e) => e.id === escolhido) ?? resultados[0];
  const centro = CENTROS[tenant.slug];
  const origemVisivel = resultados.some((e) => e.km !== null && e.km < 20) ? origem : undefined;

  return (
    <>
      <CabecalhoPagina titulo="Perto de mim" />
      <p className="mt-3 max-w-2xl text-grafite-2">
        Encontre lojas e serviços em {tenant.nome}. Use sua localização para ver os mais próximos primeiro.
      </p>
      <section
        aria-label="Busca de estabelecimentos"
        className="my-5 flex flex-wrap items-end gap-3 rounded-xl border border-borda bg-branco p-4"
      >
        <div className="campo min-w-0 basis-full sm:flex-1">
          <label htmlFor="busca-local">O que você procura?</label>
          <input
            id="busca-local"
            type="search"
            className="input"
            placeholder="Ex.: oficina, mercado ou pet shop"
            value={termo}
            maxLength={100}
            onChange={(e) => {
              setTermo(e.target.value);
              selecionar(undefined);
            }}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={buscando}
          onClick={() =>
            localizar((posicao) => {
              setOrigem(posicao);
              selecionar(undefined);
            })
          }
        >
          <Icone nome="pin" tamanho="sm" />
          {buscando ? 'Localizando…' : origem ? 'Atualizar minha localização' : 'Usar minha localização'}
        </button>
        {origem && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setOrigem(undefined);
              selecionar(undefined);
            }}
          >
            Limpar GPS
          </button>
        )}
        {erro && (
          <p role="alert" className="basis-full text-sm text-acento-escuro">
            {erro} Você ainda pode buscar pelo nome, atividade ou bairro.
          </p>
        )}
      </section>
      <p role="status" className="mb-3 text-sm text-grafite-2">
        {resultados.length} {resultados.length === 1 ? 'estabelecimento' : 'estabelecimentos'}
        {origem && ' · Distâncias aproximadas em linha reta'}
        {resultados.some((e) => e.exemplo) && ' · Inclui exemplos fictícios'}
      </p>
      {resultados.length > 0 && centro ? (
        <div className="mb-8 grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="grid gap-3">
            <MapaLocal
              centro={centro}
              marcadores={resultados}
              selecionado={selecionado?.id}
              origem={origemVisivel}
              aoSelecionar={selecionar}
            />
            {selecionado && (
              <div
                className="card flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                aria-live="polite"
              >
                <div>
                  <b>{selecionado.nome}</b>
                  <p className="text-sm text-grafite-2">{selecionado.endereco}</p>
                </div>
                <a
                  className="btn btn-sm btn-ghost"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.openstreetmap.org/?mlat=${selecionado.coordenadas.latitude}&mlon=${selecionado.coordenadas.longitude}#map=18/${selecionado.coordenadas.latitude}/${selecionado.coordenadas.longitude}`}
                >
                  Abrir no mapa
                </a>
              </div>
            )}
          </div>
          <ol className="grid gap-2">
            {resultados.map((e, i) => (
              <li
                key={e.id}
                className={`card flex flex-col items-start gap-2 p-3 ${e.id === selecionado?.id ? 'border-acento-escuro' : ''}`}
              >
                <button
                  type="button"
                  className="flex w-full items-start gap-3 text-left"
                  aria-pressed={e.id === selecionado?.id}
                  onClick={() => selecionar(e.id)}
                >
                  <span
                    aria-hidden
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-marinho text-sm font-bold text-branco"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-marinho">{e.nome}</span>
                    <span className="block text-sm text-grafite-2">
                      {e.atividade} · {e.endereco}
                    </span>
                    {e.km !== null && (
                      <span className="block text-sm font-semibold text-verde-texto">
                        {KM.format(e.km)} km
                      </span>
                    )}
                  </span>
                </button>
                {e.lojaId && (
                  <Link href={`/loja/${e.lojaId}`} className="ml-11 text-sm">
                    Ver loja
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <CaixaVazia
          icone="pin"
          titulo="Nenhum estabelecimento encontrado"
          texto="Tente uma atividade, um nome ou um bairro diferente."
        />
      )}
    </>
  );
}
