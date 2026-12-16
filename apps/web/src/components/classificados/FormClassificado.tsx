'use client';

import { useState, type FormEvent } from 'react';
import { Icone } from '@/components/ui/Icone';
import { celularValido, soDigitos } from '@/lib/regras/cadastro';
import {
  CATEGORIAS_CLASSIFICADOS,
  ESTADOS_ITEM,
  categoriaClassificado,
  exigeEstado,
  type Classificado,
  type EstadoItem,
  type TipoClassificado,
} from '@/lib/regras/classificados';
import { paraCentavos } from '@/lib/regras/dinheiro';

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const LIMITE_FOTO = 650_000;

const GRUPOS: Array<[string, string]> = [
  ['servico', 'Serviços'],
  ['comida', 'Comida caseira'],
  ['produto', 'Produtos'],
];

function lerFoto(foto: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result));
    leitor.onerror = () => reject(new Error('Não foi possível ler a foto.'));
    leitor.readAsDataURL(foto);
  });
}

const formatarPreco = (centavos: number | null) =>
  centavos === null ? '' : (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });

/**
 * Formulário de classificado (CLAUDE.md §13.25). Só aparece para quem está logado;
 * a conta é de usuário comum, não precisa ser lojista. Também edita um anúncio existente.
 */
export function FormClassificado({
  publicar,
  autorId,
  contatoPadrao = '',
  inicial,
  cancelar,
}: {
  publicar: (anuncio: Classificado) => void;
  autorId: string;
  contatoPadrao?: string;
  inicial?: Classificado;
  cancelar?: () => void;
}) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [tipo, setTipo] = useState<TipoClassificado>(inicial?.tipo ?? 'venda');
  const [categoriaId, setCategoriaId] = useState(inicial?.categoriaId ?? '');
  const [estado, setEstado] = useState<EstadoItem | ''>(inicial?.estado ?? '');
  const [foto, setFoto] = useState(inicial?.foto ?? '');
  const natureza = categoriaId ? categoriaClassificado(categoriaId).natureza : 'produto';
  const pedeEstado = categoriaId ? exigeEstado(categoriaId) : false;

  async function escolherFoto(arquivo: File | undefined) {
    if (!arquivo) return;
    if (!TIPOS_FOTO.includes(arquivo.type) || arquivo.size > LIMITE_FOTO)
      return setErro('Envie uma foto JPG, PNG ou WebP de até 650 KB.');
    setErro('');
    try {
      setFoto(await lerFoto(arquivo));
    } catch {
      setErro('Não foi possível ler a foto. Tente outra.');
    }
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const valor = (campo: string) => String(dados.get(campo) ?? '').trim();
    const titulo = valor('titulo');
    const descricao = valor('descricao');
    const bairro = valor('bairro');
    const contato = valor('contato');
    const preco = valor('preco');
    const centavos = preco ? paraCentavos(preco) : null;

    if (!CATEGORIAS_CLASSIFICADOS.some((c) => c.id === categoriaId)) return setErro('Escolha uma categoria.');
    if (pedeEstado && !estado) return setErro('Informe se o item é novo ou usado.');
    if (titulo.length < 4 || descricao.length < 10 || bairro.length < 2)
      return setErro('Preencha título, bairro e uma descrição com pelo menos 10 caracteres.');
    if (!celularValido(contato)) return setErro('Informe um WhatsApp brasileiro com DDD.');
    if (
      centavos !== null &&
      (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(preco) ||
        !Number.isSafeInteger(centavos) ||
        centavos < 0)
    )
      return setErro('Informe um valor como 150 ou 1.250,00, ou deixe em branco.');

    setErro('');
    setEnviando(true);
    try {
      publicar({
        id: inicial?.id ?? crypto.randomUUID(),
        tipo,
        titulo,
        categoriaId,
        estado: pedeEstado && estado ? estado : undefined,
        descricao,
        bairro,
        precoCentavos: centavos,
        contato: soDigitos(contato),
        foto: foto || undefined,
        autorId,
        pausado: inicial?.pausado ?? false,
        criadoEm: inicial?.criadoEm ?? new Date().toISOString(),
      });
    } catch {
      setErro('Não foi possível salvar neste navegador. Tente com uma foto menor ou sem foto.');
    } finally {
      setEnviando(false);
    }
  }

  const ehServico = natureza === 'servico';
  return (
    <form
      className="card my-4 grid gap-4 p-4 sm:grid-cols-2 sm:p-5"
      onSubmit={enviar}
      aria-label={inicial ? 'Editar anúncio' : 'Novo anúncio'}
    >
      <div className="campo sm:col-span-2">
        <label htmlFor="classificado-categoria">Categoria</label>
        <select
          id="classificado-categoria"
          className="input"
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
          required
        >
          <option value="" disabled>
            Selecione uma categoria
          </option>
          {GRUPOS.map(([natureza, rotulo]) => (
            <optgroup key={natureza} label={rotulo}>
              {CATEGORIAS_CLASSIFICADOS.filter((c) => c.natureza === natureza).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {categoriaId && (
          <span className="dica">Exemplos: {categoriaClassificado(categoriaId).exemplos}.</span>
        )}
      </div>
      <fieldset className="campo">
        <legend className="mb-1.5 text-sm font-semibold">Tipo de anúncio</legend>
        <div className="segmentado">
          {(['venda', 'procura'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
              {t === 'venda'
                ? ehServico
                  ? 'Ofereço'
                  : 'Quero vender'
                : ehServico
                  ? 'Procuro'
                  : 'Quero comprar'}
            </button>
          ))}
        </div>
      </fieldset>
      {pedeEstado ? (
        <fieldset className="campo">
          <legend className="mb-1.5 text-sm font-semibold">Estado do item</legend>
          <div className="segmentado">
            {(Object.keys(ESTADOS_ITEM) as EstadoItem[]).map((s) => (
              <button key={s} type="button" aria-pressed={estado === s} onClick={() => setEstado(s)}>
                {ESTADOS_ITEM[s]}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <span className="hidden sm:block" />
      )}
      <div className="campo sm:col-span-2">
        <label htmlFor="classificado-titulo">Título</label>
        <input
          id="classificado-titulo"
          name="titulo"
          className="input"
          required
          minLength={4}
          maxLength={80}
          defaultValue={inicial?.titulo}
          placeholder={ehServico ? 'Ex.: Pintura de casas e apartamentos' : 'Ex.: Sofá 3 lugares'}
        />
      </div>
      <div className="campo">
        <label htmlFor="classificado-preco">
          {tipo === 'procura' ? 'Orçamento em reais (opcional)' : 'Valor em reais (opcional)'}
        </label>
        <input
          id="classificado-preco"
          name="preco"
          className="input"
          inputMode="decimal"
          maxLength={16}
          placeholder="Ex.: 150,00"
          defaultValue={formatarPreco(inicial?.precoCentavos ?? null)}
          aria-describedby="classificado-preco-dica"
        />
        <span id="classificado-preco-dica" className="dica">
          Em branco, aparece “Valor a combinar”.
        </span>
      </div>
      <div className="campo">
        <label htmlFor="classificado-bairro">Bairro</label>
        <input
          id="classificado-bairro"
          name="bairro"
          className="input"
          required
          maxLength={60}
          defaultValue={inicial?.bairro}
        />
      </div>
      <div className="campo sm:col-span-2">
        <label htmlFor="classificado-descricao">Descrição</label>
        <textarea
          id="classificado-descricao"
          name="descricao"
          className="input min-h-24"
          required
          minLength={10}
          maxLength={600}
          defaultValue={inicial?.descricao}
        />
      </div>
      <div className="campo">
        <label htmlFor="classificado-whatsapp">WhatsApp com DDD</label>
        <input
          id="classificado-whatsapp"
          name="contato"
          className="input"
          type="tel"
          required
          maxLength={18}
          defaultValue={inicial?.contato ?? contatoPadrao}
        />
      </div>
      <div className="campo">
        <label htmlFor="classificado-foto">Foto (opcional)</label>
        <input
          id="classificado-foto"
          className="input"
          type="file"
          accept={TIPOS_FOTO.join(',')}
          aria-describedby="classificado-foto-dica"
          onChange={(e) => void escolherFoto(e.target.files?.[0])}
        />
        <span id="classificado-foto-dica" className="dica">
          JPG, PNG ou WebP até 650 KB.
        </span>
      </div>
      {foto && (
        <div className="flex items-center gap-3 sm:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="Prévia da foto do anúncio" className="h-20 w-28 rounded-lg object-cover" />
          <button type="button" className="btn btn-ghost btn-sm min-h-toque" onClick={() => setFoto('')}>
            <Icone nome="trash" tamanho="sm" />
            Remover foto
          </button>
        </div>
      )}
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" required className="mt-1" defaultChecked={!!inicial} />
        Concordo em exibir meu WhatsApp no anúncio para receber propostas.
      </label>
      {erro && (
        <p role="alert" className="text-sm text-acento-escuro sm:col-span-2">
          {erro}
        </p>
      )}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button className="btn btn-primary" type="submit" disabled={enviando}>
          {enviando ? 'Salvando…' : inicial ? 'Salvar alterações' : 'Publicar grátis'}
        </button>
        {cancelar && (
          <button className="btn btn-ghost" type="button" onClick={cancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
