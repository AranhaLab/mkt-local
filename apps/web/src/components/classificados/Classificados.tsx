'use client';

import { useEffect, useState } from 'react';
import { useTenant } from '@/components/providers/TenantProvider';
import { CabecalhoPagina, CaixaVazia } from '@/components/ui/Basicos';
import { Icone } from '@/components/ui/Icone';
import { celularValido, soDigitos } from '@/lib/regras/cadastro';
import { CATEGORIAS_CLASSIFICADOS, type Classificado } from '@/lib/regras/classificados';
import { reais } from '@/lib/regras/dinheiro';
import { procurarTexto } from '@/lib/regras/localizacao';
import { FormClassificado } from './FormClassificado';

function carregar(chave: string): Classificado[] {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(chave) ?? '[]');
    return Array.isArray(salvo) ? salvo : [];
  } catch {
    return [];
  }
}

export function Classificados({ exemplos, consulta }: { exemplos: Classificado[]; consulta: string }) {
  const tenant = useTenant();
  const chave = `ct-classificados-v1-${tenant.slug}`;
  const [locais, setLocais] = useState<Classificado[]>([]);
  const [termo, setTermo] = useState(consulta);
  const [tipo, setTipo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [formulario, setFormulario] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const atualizar = () => setLocais(carregar(chave));
    atualizar();
    const sincronizar = (e: StorageEvent) => {
      if (e.key === chave || e.key === null) atualizar();
    };
    window.addEventListener('storage', sincronizar);
    return () => window.removeEventListener('storage', sincronizar);
  }, [chave]);

  function salvar(lista: Classificado[]) {
    localStorage.setItem(chave, JSON.stringify(lista));
    setLocais(lista);
  }

  function publicar(anuncio: Classificado) {
    salvar([anuncio, ...carregar(chave)]);
    setFormulario(false);
    setTermo('');
    setTipo('');
    setCategoria('');
    setAviso('Anúncio publicado neste navegador.');
  }

  function remover(anuncio: Classificado) {
    if (!window.confirm(`Remover o anúncio “${anuncio.titulo}”?`)) return;
    try {
      salvar(carregar(chave).filter((a) => a.id !== anuncio.id));
      setAviso('Anúncio removido.');
    } catch {
      setAviso('Não foi possível remover o anúncio. Tente novamente.');
    }
  }

  const idsLocais = new Set(locais.map((a) => a.id));
  const anuncios = [...locais, ...exemplos].filter(
    (a) =>
      (!tipo || a.tipo === tipo) &&
      (!categoria || a.categoria === categoria) &&
      procurarTexto(termo, `${a.titulo} ${a.descricao} ${a.bairro} ${a.categoria}`),
  );

  return (
    <>
      <CabecalhoPagina
        titulo="Classificados"
        acao={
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
        }
      />
      <p className="mt-3 max-w-2xl text-grafite-2">
        Compre e venda entre pessoas de {tenant.nome}. Publique gratuitamente e combine a negociação direto
        com quem anunciou.
      </p>
      <p className="mt-1 text-sm text-grafite-2">
        Modo demonstração. Novos anúncios são salvos neste navegador.
      </p>
      <p role="status" className="my-2 text-sm font-semibold text-verde-texto">
        {aviso}
      </p>
      {formulario && <FormClassificado publicar={publicar} />}
      <section
        aria-label="Filtros de classificados"
        className="my-5 grid grid-cols-2 items-end gap-3 rounded-xl border border-borda bg-branco p-4 sm:grid-cols-[2fr_1fr_1fr]"
      >
        <div className="campo col-span-2 sm:col-span-1">
          <label htmlFor="classificado-busca">Buscar nos classificados</label>
          <input
            id="classificado-busca"
            type="search"
            className="input"
            value={termo}
            maxLength={100}
            placeholder="Ex.: TV, computador ou carro"
            onChange={(e) => setTermo(e.target.value)}
          />
        </div>
        <div className="campo">
          <label htmlFor="classificado-filtro-tipo">Negociação</label>
          <select
            id="classificado-filtro-tipo"
            className="input"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="">Todos os anúncios</option>
            <option value="venda">À venda</option>
            <option value="procura">Procura-se</option>
          </select>
        </div>
        <div className="campo">
          <label htmlFor="classificado-filtro-categoria">Categoria do anúncio</label>
          <select
            id="classificado-filtro-categoria"
            className="input"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {CATEGORIAS_CLASSIFICADOS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </section>
      {anuncios.length ? (
        <ul className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {anuncios.map((a) => (
            <li key={a.id} className="card flex min-w-0 flex-col overflow-hidden p-0">
              {a.foto ? (
                // A foto local é uma URL data, e os exemplos usam fotos estáticas do protótipo.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={a.foto}
                  alt=""
                  loading="lazy"
                  className="aspect-[5/2] w-full bg-azul-nevoa object-cover"
                />
              ) : (
                <div
                  className="grid aspect-[5/2] place-items-center bg-azul-nevoa text-azul"
                  aria-hidden="true"
                >
                  <Icone nome={a.tipo === 'procura' ? 'search' : 'tag'} tamanho="lg" />
                </div>
              )}
              <article className="flex grow flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="pill pill-indicada">{a.tipo === 'venda' ? 'À venda' : 'Procura-se'}</span>
                  <span className="text-grafite-2">{a.categoria}</span>
                </div>
                <h2 className="break-words text-lg font-bold text-marinho">{a.titulo}</h2>
                <p className="text-sm text-grafite-2">{a.bairro}</p>
                <p className="font-bold text-marinho">
                  {a.precoCentavos === null
                    ? 'Valor a combinar'
                    : `${a.tipo === 'procura' ? 'Até ' : ''}${reais(a.precoCentavos)}`}
                </p>
                <p className="grow whitespace-pre-line break-words text-sm text-grafite-2">{a.descricao}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  {a.contato && celularValido(a.contato) ? (
                    <a
                      href={`https://wa.me/55${soDigitos(a.contato)}`}
                      className="btn btn-primary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Icone nome="chat" tamanho="sm" /> Conversar no WhatsApp
                    </a>
                  ) : (
                    <span className="text-xs text-grafite-2">Anúncio de exemplo</span>
                  )}
                  {idsLocais.has(a.id) && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      aria-label={`Remover anúncio ${a.titulo}`}
                      onClick={() => remover(a)}
                    >
                      Remover
                    </button>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <CaixaVazia
          icone="tag"
          titulo="Nenhum anúncio encontrado"
          texto="Mude os filtros ou publique o primeiro anúncio desta busca."
        />
      )}
    </>
  );
}
