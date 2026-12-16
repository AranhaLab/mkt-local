'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useTenant } from '@/components/providers/TenantProvider';
import { CabecalhoPagina, CaixaVazia } from '@/components/ui/Basicos';
import { Icone } from '@/components/ui/Icone';
import { usePosicaoAtual } from '@/hooks/usePosicaoAtual';
import { useRota } from '@/hooks/useRota';
import { distanciaEmKm, procurarTexto } from '@/lib/regras/localizacao';
import { formatarDuracao, iconeAtividade } from '@/lib/regras/rota';
import { CENTROS, type Estabelecimento } from '@/mocks/estabelecimentos';
import { useAdmin } from '@/stores/admin';
import { usePainel } from '@/stores/painel';
import type { Coordenadas, Loja } from '@/types/domain';
import { MapaGrande } from './MapaGrande';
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
  const [mapaGrande, setMapaGrande] = useState(false);
  const fecharMapa = useCallback(() => setMapaGrande(false), []);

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
    .map((e) => ({
      ...e,
      icone: iconeAtividade(e.atividade),
      km: origem ? distanciaEmKm(origem, e.coordenadas) : null,
    }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  const selecionado = resultados.find((e) => e.id === escolhido) ?? resultados[0];
  const centro = CENTROS[tenant.slug];
  const origemVisivel = resultados.some((e) => e.km !== null && e.km < 20) ? origem : undefined;
  // Rota só com a localização da pessoa e destino a até 50 km (fora disso, a pessoa está em outra cidade).
  const destinoRota =
    origemVisivel && selecionado && selecionado.km !== null && selecionado.km <= 50
      ? selecionado.coordenadas
      : undefined;
  const rota = useRota(origemVisivel, destinoRota);
  const trajeto = rota.estado === 'ok' ? rota.rota.pontos : undefined;
  const resumoRota =
    selecionado && destinoRota ? (
      <p className="m-0 flex items-center gap-1.5 text-sm" aria-live="polite">
        <Icone nome="car" tamanho="sm" />
        {rota.estado === 'ok' ? (
          <span>
            <b className="text-verde-texto">
              {KM.format(rota.rota.distanciaKm)} km · {formatarDuracao(rota.rota.minutos)} de carro
            </b>{' '}
            <span className="text-grafite-2">pelas ruas, sem contar o trânsito</span>
          </span>
        ) : rota.estado === 'erro' ? (
          <span className="text-grafite-2">
            Não foi possível traçar a rota agora. Em linha reta: {KM.format(selecionado.km ?? 0)} km.
          </span>
        ) : (
          <span className="text-grafite-2">Calculando a rota…</span>
        )}
      </p>
    ) : null;
  const linkExterno = selecionado
    ? destinoRota && origemVisivel
      ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${origemVisivel.latitude}%2C${origemVisivel.longitude}%3B${selecionado.coordenadas.latitude}%2C${selecionado.coordenadas.longitude}`
      : `https://www.openstreetmap.org/?mlat=${selecionado.coordenadas.latitude}&mlon=${selecionado.coordenadas.longitude}#map=18/${selecionado.coordenadas.latitude}/${selecionado.coordenadas.longitude}`
    : '';

  return (
    <>
      {mapaGrande && centro && (
        <MapaGrande
          titulo={selecionado ? selecionado.nome : 'Perto de mim'}
          fechar={fecharMapa}
          centro={centro}
          marcadores={resultados}
          selecionado={selecionado?.id}
          origem={origemVisivel}
          rota={trajeto}
          aoSelecionar={selecionar}
          rodape={
            selecionado && (
              <div className="flex flex-col gap-1">
                <b>{selecionado.nome}</b>
                <span className="text-sm text-grafite-2">
                  {selecionado.atividade} · {selecionado.endereco}
                </span>
                {resumoRota}
              </div>
            )
          }
        />
      )}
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
              rota={trajeto}
              aoSelecionar={selecionar}
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm min-h-toque justify-self-start"
              onClick={() => setMapaGrande(true)}
            >
              <Icone nome="ampliar" tamanho="sm" />
              Ver mapa grande
            </button>
            {selecionado && (
              <div
                className="card flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                aria-live="polite"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <b>{selecionado.nome}</b>
                  <p className="m-0 text-sm text-grafite-2">{selecionado.endereco}</p>
                  {resumoRota}
                </div>
                <a className="btn btn-sm btn-ghost" target="_blank" rel="noreferrer" href={linkExterno}>
                  Abrir no mapa
                </a>
              </div>
            )}
          </div>
          <ol className="grid gap-2">
            {resultados.map((e) => (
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
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-branco ${e.id === selecionado?.id ? 'bg-acento-escuro' : 'bg-marinho'}`}
                  >
                    <Icone nome={e.icone} tamanho="sm" />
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
                  <Link href={`/loja/${e.lojaId}`} className="ml-12 text-sm">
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
