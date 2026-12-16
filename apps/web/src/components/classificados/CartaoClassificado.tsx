import type { ReactNode } from 'react';
import { Icone } from '@/components/ui/Icone';
import { celularValido, soDigitos } from '@/lib/regras/cadastro';
import {
  ESTADOS_ITEM,
  categoriaClassificado,
  rotuloTipo,
  type Classificado,
} from '@/lib/regras/classificados';
import { reais } from '@/lib/regras/dinheiro';

/** Cartão de um classificado: usado na lista pública e em Conta › Meus anúncios. */
export function CartaoClassificado({
  anuncio: a,
  acoes,
  meu = false,
  distancia,
}: {
  anuncio: Classificado;
  /** Botões extras (ex.: pausar, editar, excluir em Meus anúncios). */
  acoes?: ReactNode;
  /** Mostra o selo "Seu anúncio". */
  meu?: boolean;
  /** Distância aproximada até o bairro, quando a pessoa usa a localização. */
  distancia?: string;
}) {
  const categoria = categoriaClassificado(a.categoriaId);
  return (
    <article className="card flex h-full min-w-0 flex-col overflow-hidden p-0">
      <div className="relative">
        {a.foto ? (
          // Foto do anúncio: exemplo estático ou imagem enviada no navegador (data URL).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.foto}
            alt=""
            loading="lazy"
            className="aspect-[4/3] w-full bg-azul-nevoa object-cover"
          />
        ) : (
          <div className="grid aspect-[4/3] place-items-center bg-azul-nevoa text-azul" aria-hidden="true">
            <Icone nome={categoria.icone} tamanho="lg" />
          </div>
        )}
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-branco/95 px-2.5 py-1 text-xs font-semibold text-marinho shadow-1">
          {rotuloTipo(a.tipo, a.categoriaId)}
        </span>
        {a.pausado && (
          <span className="absolute right-2 top-2 rounded-full bg-marinho px-2.5 py-1 text-xs font-semibold text-branco">
            Pausado
          </span>
        )}
      </div>
      <div className="flex grow flex-col gap-1.5 p-3.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-grafite-2">
          <span className="inline-flex items-center gap-1">
            <Icone nome={categoria.icone} tamanho="sm" />
            {categoria.nome}
          </span>
          {a.estado && <span className="pill">{ESTADOS_ITEM[a.estado]}</span>}
          {meu && <span className="pill pill-local">Seu anúncio</span>}
        </span>
        <h3 className="break-words text-base font-bold leading-snug text-marinho">{a.titulo}</h3>
        <p className="font-titulo text-lg font-bold text-marinho">
          {a.precoCentavos === null
            ? 'Valor a combinar'
            : `${a.tipo === 'procura' ? 'Até ' : ''}${reais(a.precoCentavos)}`}
        </p>
        <p className="line-clamp-3 grow break-words text-sm text-grafite-2">{a.descricao}</p>
        <span className="inline-flex items-center gap-1 text-xs text-grafite-2">
          <Icone nome="pin" tamanho="sm" />
          {a.bairro}
          {distancia && <b className="font-semibold text-verde-texto">· {distancia}</b>}
        </span>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {a.contato && celularValido(a.contato) ? (
            <a
              href={`https://wa.me/55${soDigitos(a.contato)}`}
              className="btn btn-primary btn-sm min-h-toque"
              target="_blank"
              rel="noreferrer"
              aria-label={`Conversar no WhatsApp sobre ${a.titulo}`}
            >
              <Icone nome="chat" tamanho="sm" /> WhatsApp
            </a>
          ) : (
            <span className="text-xs text-grafite-2">Anúncio de exemplo</span>
          )}
          {acoes}
        </div>
      </div>
    </article>
  );
}
