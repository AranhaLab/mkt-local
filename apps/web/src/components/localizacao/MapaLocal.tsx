'use client';

import { Icone, type NomeIcone } from '@/components/ui/Icone';
import type { Coordenadas } from '@/types/domain';

interface Marcador {
  id: string;
  nome: string;
  coordenadas: Coordenadas;
  /** Ícone da atividade (igreja, chave de oficina, sacola…). */
  icone?: NomeIcone;
}

const LADO = 256;
const LIMITE_LATITUDE = 85.05112878;

// Web Mercator, projeção das imagens XYZ do OpenStreetMap.
function projetar({ latitude, longitude }: Coordenadas) {
  const rad = (Math.max(-LIMITE_LATITUDE, Math.min(LIMITE_LATITUDE, latitude)) * Math.PI) / 180;
  return { x: (longitude + 180) / 360, y: (1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2 };
}

function desprojetar(x: number, y: number): Coordenadas {
  return {
    longitude: ((((x * 360) % 360) + 360) % 360) - 180,
    latitude: (Math.atan(Math.sinh(Math.PI * (1 - 2 * Math.max(0, Math.min(1, y))))) * 180) / Math.PI,
  };
}

function enquadrar(pontos: Coordenadas[], LARGURA: number, ALTURA: number) {
  const projetados = pontos.map(projetar);
  const xs = projetados.map((p) => p.x);
  const ys = projetados.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const zoom = Math.max(
    1,
    Math.min(
      16,
      Math.floor(
        Math.log2(
          Math.min((LARGURA - 100) / (LADO * (maxX - minX)), (ALTURA - 100) / (LADO * (maxY - minY))),
        ),
      ),
    ),
  );
  const escala = LADO * 2 ** zoom;
  return {
    zoom,
    escala,
    esquerda: ((minX + maxX) / 2) * escala - LARGURA / 2,
    topo: ((minY + maxY) / 2) * escala - ALTURA / 2,
  };
}

export function MapaLocal({
  centro,
  marcadores,
  selecionado,
  origem,
  rota,
  aoSelecionar,
  aoMarcar,
  largura: LARGURA = 768,
  altura: ALTURA = 480,
  preencher = false,
}: {
  centro: Coordenadas;
  marcadores: Marcador[];
  selecionado?: string;
  origem?: Coordenadas;
  /** Trajeto pelas ruas até o selecionado, desenhado por cima do mapa. */
  rota?: Coordenadas[];
  aoSelecionar?: (id: string) => void;
  aoMarcar?: (posicao: Coordenadas) => void;
  /** Tamanho do quadro em px; a proporção do mapa segue esses valores. */
  largura?: number;
  altura?: number;
  /** Mapa grande: ocupa a área do pai, sem borda arredondada. */
  preencher?: boolean;
}) {
  // Com rota, enquadra o trajeto; sem rota, todos os marcadores e a posição da pessoa.
  const pontos = rota?.length
    ? [...rota, ...(origem ? [origem] : [])]
    : [...marcadores.map((m) => m.coordenadas), ...(origem ? [origem] : [])];
  const { zoom, escala, esquerda, topo } = enquadrar(pontos.length ? pontos : [centro], LARGURA, ALTURA);
  const pixel = (c: Coordenadas) => {
    const p = projetar(c);
    return `${(p.x * escala - esquerda).toFixed(1)},${(p.y * escala - topo).toFixed(1)}`;
  };
  const tiles = [];
  const n = 2 ** zoom;
  for (
    let y = Math.max(0, Math.floor(topo / LADO));
    y <= Math.min(n - 1, Math.floor((topo + ALTURA) / LADO));
    y++
  ) {
    for (let x = Math.floor(esquerda / LADO); x <= Math.floor((esquerda + LARGURA) / LADO); x++) {
      tiles.push({ x, y, url: `https://tile.openstreetmap.org/${zoom}/${((x % n) + n) % n}/${y}.png` });
    }
  }
  const posicao = ({ latitude, longitude }: Coordenadas) => {
    const p = projetar({ latitude, longitude });
    return {
      left: `${((p.x * escala - esquerda) / LARGURA) * 100}%`,
      top: `${((p.y * escala - topo) / ALTURA) * 100}%`,
    };
  };

  return (
    <div
      role="region"
      aria-label="Mapa de localização"
      className={
        preencher
          ? 'h-full overflow-hidden bg-azul-nevoa'
          : 'overflow-hidden rounded-xl border border-borda bg-azul-nevoa'
      }
    >
      <div className="relative isolate overflow-hidden" style={{ aspectRatio: `${LARGURA} / ${ALTURA}` }}>
        {tiles.map(({ x, y, url }) => (
          // Tiles têm tamanho e posição definidos pela projeção, sem otimização ou proxy.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${zoom}/${x}/${y}`}
            src={url}
            alt=""
            draggable={false}
            className="pointer-events-none absolute max-w-none"
            style={{
              left: `${((x * LADO - esquerda) / LARGURA) * 100}%`,
              top: `${((y * LADO - topo) / ALTURA) * 100}%`,
              width: `${(LADO / LARGURA) * 100}%`,
              height: `${(LADO / ALTURA) * 100}%`,
            }}
          />
        ))}
        {aoMarcar && (
          <button
            type="button"
            className="absolute inset-0 cursor-crosshair"
            aria-label="Marcar no mapa. Use as setas para ajustar o ponto pelo teclado."
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const x = e.detail ? ((e.clientX - r.left) / r.width) * LARGURA : LARGURA / 2;
              const y = e.detail ? ((e.clientY - r.top) / r.height) * ALTURA : ALTURA / 2;
              aoMarcar(desprojetar((esquerda + x) / escala, (topo + y) / escala));
            }}
            onKeyDown={(e) => {
              const delta = {
                ArrowLeft: [-16, 0],
                ArrowRight: [16, 0],
                ArrowUp: [0, -16],
                ArrowDown: [0, 16],
              }[e.key];
              if (!delta) return;
              e.preventDefault();
              aoMarcar(
                desprojetar(
                  (esquerda + LARGURA / 2 + delta[0]!) / escala,
                  (topo + ALTURA / 2 + delta[1]!) / escala,
                ),
              );
            }}
          />
        )}
        {rota && rota.length > 1 && (
          <svg
            aria-hidden
            viewBox={`0 0 ${LARGURA} ${ALTURA}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polyline
              points={rota.map(pixel).join(' ')}
              fill="none"
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-branco"
            />
            <polyline
              points={rota.map(pixel).join(' ')}
              fill="none"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-azul"
            />
          </svg>
        )}
        {origem && (
          <span
            title="Sua localização"
            aria-label="Sua localização"
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-branco bg-azul shadow-1"
            style={posicao(origem)}
          />
        )}
        {marcadores.map((m) =>
          aoSelecionar ? (
            <button
              key={m.id}
              type="button"
              title={m.nome}
              aria-label={`Mostrar ${m.nome} no mapa`}
              aria-pressed={selecionado === m.id}
              onClick={() => aoSelecionar(m.id)}
              className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-branco text-branco shadow-1 ${selecionado === m.id ? 'z-10 bg-acento-escuro' : 'bg-marinho'}`}
              style={posicao(m.coordenadas)}
            >
              <Icone nome={m.icone ?? 'pin'} tamanho="sm" />
            </button>
          ) : (
            <span
              key={m.id}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full text-acento-escuro"
              style={posicao(m.coordenadas)}
            >
              <Icone nome="pin" tamanho="lg" />
            </span>
          ),
        )}
      </div>
      <div className="flex flex-wrap justify-end gap-x-3 bg-branco px-3 py-1 text-xs">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
      </div>
    </div>
  );
}
