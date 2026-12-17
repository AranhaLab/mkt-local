'use client';

import { useState } from 'react';
import { Cadastro, Entrar } from '@/components/conta/Autenticacao';
import type { Usuario } from '@/types/domain';

export function ContatoCheckout({ usuario }: { usuario: Usuario | null }) {
  const [fazendoLogin, setFazendoLogin] = useState(false);

  return (
    <section aria-labelledby="checkout-contato" className="border-b border-borda pb-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="checkout-contato" tabIndex={-1}>
          Contato
        </h2>
        {!usuario && (
          <button
            type="button"
            className="min-h-toque text-sm font-semibold text-azul underline underline-offset-2"
            onClick={() => setFazendoLogin((atual) => !atual)}
          >
            {fazendoLogin ? 'Criar conta' : 'Fazer login'}
          </button>
        )}
      </div>
      {usuario ? (
        <div className="rounded-lg border border-borda bg-linho px-4 py-3">
          <p className="m-0 text-sm font-semibold">{usuario.nome}</p>
          <p className="m-0 break-all text-sm text-grafite-2">{usuario.email}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="m-0 text-sm text-grafite-2">
            {fazendoLogin
              ? 'Entre para continuar com sua sacola e os dados que você já preencheu.'
              : 'Crie sua conta aqui para receber avisos e acompanhar o pedido.'}
          </p>
          {fazendoLogin ? <Entrar next="checkout" embutido /> : <Cadastro next="checkout" embutido />}
        </div>
      )}
    </section>
  );
}
