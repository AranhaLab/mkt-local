'use client';

import { MapaLocal } from '@/components/localizacao/MapaLocal';
import { useTenant } from '@/components/providers/TenantProvider';
import { Icone } from '@/components/ui/Icone';
import { usePosicaoAtual } from '@/hooks/usePosicaoAtual';
import type { Coordenadas } from '@/types/domain';
import { CENTROS } from '@/mocks/estabelecimentos';

export function LocalizacaoUnidade({
  posicao,
  travado,
  aoMarcar,
}: {
  posicao?: Coordenadas;
  travado: boolean;
  aoMarcar: (posicao?: Coordenadas) => void;
}) {
  const tenant = useTenant();
  const { localizar, buscando, erro } = usePosicaoAtual();
  const centro = posicao ?? CENTROS[tenant.slug];

  return (
    <section
      aria-labelledby="localizacao-unidade"
      className="flex flex-col gap-2 rounded-xl border border-borda p-3 sm:col-span-2"
    >
      <h3 id="localizacao-unidade" className="font-bold text-marinho">
        Localização no mapa
      </h3>
      <p className="text-sm text-grafite-2">
        Marque a entrada da unidade no mapa. Use o GPS quando estiver no endereço do estabelecimento.
      </p>
      {!travado && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={buscando}
            onClick={() => localizar(aoMarcar)}
          >
            <Icone nome="pin" tamanho="sm" />
            {buscando ? 'Localizando…' : 'Usar GPS da unidade'}
          </button>
          {posicao && (
            <button type="button" className="btn btn-ghost" onClick={() => aoMarcar(undefined)}>
              Remover marcação
            </button>
          )}
        </div>
      )}
      {erro && (
        <p role="alert" className="text-sm text-acento-escuro">
          {erro} Se preferir, marque o ponto no mapa.
        </p>
      )}
      {centro && (
        <MapaLocal
          centro={centro}
          marcadores={posicao ? [{ id: 'unidade', nome: 'Unidade', coordenadas: posicao }] : []}
          aoMarcar={travado ? undefined : aoMarcar}
        />
      )}
      <p role="status" className="text-sm text-grafite-2">
        {posicao
          ? `Ponto marcado (${posicao.latitude.toFixed(5)}, ${posicao.longitude.toFixed(5)}).`
          : 'Localização opcional. Unidades com um ponto marcado podem aparecer na busca por perto.'}
      </p>
    </section>
  );
}
