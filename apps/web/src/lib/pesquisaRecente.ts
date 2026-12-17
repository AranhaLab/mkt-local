const LIMITE_RESULTADOS = 32;
const LIMITE_POR_BUSCA = 12;

export const chavePesquisaRecente = (tenant: string) => `ct-pesquisas-recentes-v1:${tenant}`;

export function lerPesquisaRecente(tenant: string): string | null {
  try {
    return localStorage.getItem(chavePesquisaRecente(tenant));
  } catch {
    return null;
  }
}

export function idsPesquisaRecente(valor: string | null): string[] {
  try {
    const itens: unknown = valor ? JSON.parse(valor) : [];
    return Array.isArray(itens)
      ? itens.filter((id): id is string => typeof id === 'string').slice(0, LIMITE_RESULTADOS)
      : [];
  } catch {
    return [];
  }
}

export function salvarPesquisaRecente(tenant: string, ids: string[]): void {
  if (!ids.length) return;
  const anteriores = idsPesquisaRecente(lerPesquisaRecente(tenant));
  const recentes = [...new Set([...ids.slice(0, LIMITE_POR_BUSCA), ...anteriores])];
  atualizarPesquisaRecente(tenant, JSON.stringify(recentes.slice(0, LIMITE_RESULTADOS)));
}

export function limparPesquisaRecente(tenant: string): void {
  atualizarPesquisaRecente(tenant, null);
}

function atualizarPesquisaRecente(tenant: string, valor: string | null): void {
  const chave = chavePesquisaRecente(tenant);
  try {
    if (localStorage.getItem(chave) === valor) return;
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
    // O navegador dispara storage nas outras abas. A atual também precisa atualizar.
    window.dispatchEvent(new StorageEvent('storage', { key: chave, newValue: valor }));
  } catch {
    // A pesquisa e a compra continuam disponíveis sem armazenamento local.
  }
}
