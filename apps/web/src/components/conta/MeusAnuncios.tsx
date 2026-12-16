'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CartaoClassificado } from '@/components/classificados/CartaoClassificado';
import { FormClassificado } from '@/components/classificados/FormClassificado';
import { useTenant } from '@/components/providers/TenantProvider';
import { CaixaVazia } from '@/components/ui/Basicos';
import { Icone } from '@/components/ui/Icone';
import type { Classificado } from '@/lib/regras/classificados';
import { useClassificadosLocais } from '@/stores/classificados';
import { useComprador } from '@/stores/comprador';

/**
 * Conta › Meus anúncios (CLAUDE.md §13.25): os classificados que a pessoa publicou,
 * com criar, editar, pausar e excluir. Na demonstração, ficam neste navegador.
 */
export function MeusAnuncios() {
  const tenant = useTenant();
  const usuario = useComprador((s) => s.usuario)!;
  const { lista, carregado, publicar, atualizar, remover } = useClassificadosLocais(tenant.slug);
  const [editando, setEditando] = useState<Classificado | 'novo' | null>(null);
  const [aviso, setAviso] = useState('');
  const meus = lista.filter((a) => a.autorId === usuario.id);

  const salvar = (anuncio: Classificado) => {
    if (editando === 'novo') {
      publicar(anuncio);
      setAviso('Anúncio publicado nos Classificados.');
    } else {
      atualizar(anuncio.id, anuncio);
      setAviso('Alterações salvas.');
    }
    setEditando(null);
  };

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="mb-1">Meus anúncios</h2>
          <p className="m-0 text-sm text-grafite-2">
            Seus classificados de produtos e serviços. Pausado não aparece para os outros, mas fica guardado
            aqui.
          </p>
        </div>
        {editando === null && (
          <button type="button" className="btn btn-primary" onClick={() => setEditando('novo')}>
            <Icone nome="plus" tamanho="sm" />
            Novo anúncio
          </button>
        )}
      </div>
      <p role="status" className="m-0 text-sm font-semibold text-verde-texto">
        {aviso}
      </p>
      {editando !== null && (
        <FormClassificado
          key={editando === 'novo' ? 'novo' : editando.id}
          autorId={usuario.id}
          contatoPadrao={usuario.celular}
          inicial={editando === 'novo' ? undefined : editando}
          publicar={salvar}
          cancelar={() => setEditando(null)}
        />
      )}
      {carregado && !meus.length && editando === null ? (
        <CaixaVazia
          icone="tag"
          titulo="Você ainda não anunciou"
          texto="Venda o que não usa mais ou divulgue o seu serviço. É grátis."
          acao={
            <Link href="/classificados" className="btn btn-ghost">
              Ver os Classificados
            </Link>
          }
        />
      ) : (
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
          {meus.map((a) => (
            <li key={a.id}>
              <CartaoClassificado
                anuncio={a}
                acoes={
                  <>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm min-h-toque"
                      aria-label={`Editar ${a.titulo}`}
                      onClick={() => {
                        setEditando(a);
                        setAviso('');
                      }}
                    >
                      <Icone nome="edit" tamanho="sm" />
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm min-h-toque"
                      aria-label={`${a.pausado ? 'Reativar' : 'Pausar'} ${a.titulo}`}
                      onClick={() => {
                        atualizar(a.id, { pausado: !a.pausado });
                        setAviso(a.pausado ? 'Anúncio reativado.' : 'Anúncio pausado.');
                      }}
                    >
                      <Icone nome={a.pausado ? 'play' : 'pause'} tamanho="sm" />
                      {a.pausado ? 'Reativar' : 'Pausar'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm min-h-toque"
                      aria-label={`Excluir ${a.titulo}`}
                      onClick={() => {
                        if (
                          !window.confirm(`Excluir o anúncio “${a.titulo}”? Essa ação não pode ser desfeita.`)
                        )
                          return;
                        remover(a.id);
                        setAviso('Anúncio excluído.');
                      }}
                    >
                      <Icone nome="trash" tamanho="sm" />
                      Excluir
                    </button>
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
