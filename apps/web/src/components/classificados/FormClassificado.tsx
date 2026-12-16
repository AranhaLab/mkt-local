'use client';

import { useState, type FormEvent } from 'react';
import { celularValido, soDigitos } from '@/lib/regras/cadastro';
import { CATEGORIAS_CLASSIFICADOS, type Classificado } from '@/lib/regras/classificados';
import { paraCentavos } from '@/lib/regras/dinheiro';

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const LIMITE_FOTO = 650_000;

function lerFoto(foto: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result));
    leitor.onerror = () => reject(new Error('Não foi possível ler a foto.'));
    leitor.readAsDataURL(foto);
  });
}

export function FormClassificado({ publicar }: { publicar: (anuncio: Classificado) => void }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [tipo, setTipo] = useState<Classificado['tipo']>('venda');

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const valor = (campo: string) => String(dados.get(campo) ?? '').trim();
    const titulo = valor('titulo');
    const descricao = valor('descricao');
    const bairro = valor('bairro');
    const categoria = CATEGORIAS_CLASSIFICADOS.find((c) => c === valor('categoria'));
    const contato = valor('contato');
    const preco = valor('preco');
    const centavos = preco ? paraCentavos(preco) : null;
    const arquivo = dados.get('foto');
    const temFoto = arquivo instanceof File && arquivo.size > 0;

    if (titulo.length < 4 || !categoria || descricao.length < 10 || bairro.length < 2)
      return setErro('Preencha título, categoria, bairro e uma descrição com pelo menos 10 caracteres.');
    if (!celularValido(contato)) return setErro('Informe um WhatsApp brasileiro com DDD.');
    if (
      centavos !== null &&
      (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(preco) ||
        !Number.isSafeInteger(centavos) ||
        centavos < 0)
    )
      return setErro('Informe um valor como 150 ou 1.250,00, ou deixe em branco.');
    if (temFoto && (!TIPOS_FOTO.includes(arquivo.type) || arquivo.size > LIMITE_FOTO))
      return setErro('Envie uma foto JPG, PNG ou WebP de até 650 KB.');

    setErro('');
    setEnviando(true);
    try {
      publicar({
        id: crypto.randomUUID(),
        tipo,
        titulo,
        categoria,
        descricao,
        bairro,
        precoCentavos: centavos,
        contato: soDigitos(contato),
        foto: temFoto ? await lerFoto(arquivo) : undefined,
      });
    } catch {
      setErro(
        'Não foi possível salvar o anúncio neste navegador. Tente novamente com uma foto menor ou sem foto.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      className="card my-4 grid gap-4 p-4 sm:grid-cols-2 sm:p-5"
      onSubmit={enviar}
      aria-label="Novo anúncio"
    >
      <div className="campo">
        <label htmlFor="classificado-tipo">Tipo de anúncio</label>
        <select
          id="classificado-tipo"
          className="input"
          value={tipo}
          onChange={(e) => setTipo(e.target.value === 'procura' ? 'procura' : 'venda')}
        >
          <option value="venda">Quero vender</option>
          <option value="procura">Quero comprar</option>
        </select>
      </div>
      <div className="campo">
        <label htmlFor="classificado-categoria">Categoria</label>
        <select id="classificado-categoria" name="categoria" className="input" defaultValue="" required>
          <option value="" disabled>
            Selecione uma categoria
          </option>
          {CATEGORIAS_CLASSIFICADOS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="campo sm:col-span-2">
        <label htmlFor="classificado-titulo">Título</label>
        <input
          id="classificado-titulo"
          name="titulo"
          className="input"
          required
          minLength={4}
          maxLength={80}
        />
      </div>
      <div className="campo">
        <label htmlFor="classificado-preco">
          {tipo === 'venda' ? 'Preço em reais (opcional)' : 'Orçamento em reais (opcional)'}
        </label>
        <input
          id="classificado-preco"
          name="preco"
          className="input"
          inputMode="decimal"
          maxLength={16}
          placeholder="Ex.: 150,00"
        />
      </div>
      <div className="campo">
        <label htmlFor="classificado-bairro">Bairro</label>
        <input id="classificado-bairro" name="bairro" className="input" required maxLength={60} />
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
        />
      </div>
      <div className="campo">
        <label htmlFor="classificado-foto">Foto (opcional)</label>
        <input
          id="classificado-foto"
          name="foto"
          className="input"
          type="file"
          accept={TIPOS_FOTO.join(',')}
          aria-describedby="classificado-foto-dica"
        />
        <span id="classificado-foto-dica" className="dica">
          JPG, PNG ou WebP até 650 KB.
        </span>
      </div>
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" required className="mt-1" />
        Concordo em exibir meu WhatsApp no anúncio para receber propostas.
      </label>
      {erro && (
        <p role="alert" className="text-sm text-acento-escuro sm:col-span-2">
          {erro}
        </p>
      )}
      <div className="sm:col-span-2">
        <button className="btn btn-primary" type="submit" disabled={enviando}>
          {enviando ? 'Publicando…' : 'Publicar grátis'}
        </button>
      </div>
    </form>
  );
}
