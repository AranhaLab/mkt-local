import { expect, test, type Page } from '@playwright/test';
import { chavePesquisaRecente } from '../src/lib/pesquisaRecente';
import type { Pedido } from '../src/types/domain';

const CHAVE_PESQUISA = chavePesquisaRecente('cianorte');
const TORNEIRA = 'Torneira gourmet inox monocomando';
const EBOOK = 'E-book — Guia do enxoval da casa';

async function abrirVitrine(page: Page, cookies: 'Aceitar todos' | 'Só necessários', pedidos: Pedido[] = []) {
  await page.addInitScript((pedidosIniciais) => {
    if (!localStorage.getItem('ct-comprador-v1')) {
      localStorage.setItem(
        'ct-comprador-v1',
        JSON.stringify({
          state: { cep: '87200-000', cepConfirmado: true, pedidos: pedidosIniciais },
          version: 0,
        }),
      );
    }
  }, pedidos);
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: 'Preferências de cookies' });
  await banner.getByRole('button', { name: cookies }).click();
  await expect(banner).toBeHidden();
}

async function buscar(page: Page, termo: string, produto: string) {
  const busca = page.getByRole('search');
  await busca.getByRole('textbox', { name: 'Buscar' }).fill(termo);
  await busca.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('heading', { name: `Resultados para “${termo}”` })).toBeVisible();
  await expect(page.getByRole('main').getByText(produto, { exact: true })).toBeVisible();
}

function historico(page: Page) {
  return page.evaluate((chave) => localStorage.getItem(chave), CHAVE_PESQUISA);
}

test('visitante vê buscas recentes após voltar e recarregar, e pode limpá-las na sacola', async ({
  page,
}) => {
  await abrirVitrine(page, 'Aceitar todos');
  await buscar(page, 'Torneira gourmet', TORNEIRA);
  await expect.poll(() => historico(page)).toBe('["p6"]');

  const sugestoesNaHome = page.getByRole('region', { name: 'Das suas buscas recentes', exact: true });
  await page.goBack();
  await expect(sugestoesNaHome.getByText(TORNEIRA, { exact: true })).toBeVisible();
  await page.reload();
  await expect(sugestoesNaHome.getByText(TORNEIRA, { exact: true })).toBeVisible();

  await buscar(page, 'Guia do enxoval da casa', EBOOK);
  await expect.poll(() => historico(page)).toBe('["p35","p6"]');
  await page.goto('/');
  await expect(sugestoesNaHome.getByText(EBOOK, { exact: true })).toBeVisible();
  await expect(sugestoesNaHome.getByText(TORNEIRA, { exact: true })).toBeVisible();

  // Um produto de outra categoria mantém a sacola aberta sem explicar a sugestão da torneira.
  await page.goto('/p/p35');
  await page.getByRole('button', { name: 'Comprar agora', exact: true }).click();
  await expect(page).toHaveURL(/\/sacola$/);
  const sugestoesNaSacola = page.getByRole('region', { name: 'Sugestões para você', exact: true });
  await expect(sugestoesNaSacola.getByText(TORNEIRA, { exact: true })).toBeVisible();
  await expect(sugestoesNaSacola.getByText(EBOOK, { exact: true })).toHaveCount(0);

  await sugestoesNaSacola.getByRole('link', { name: /Torneira gourmet inox monocomando/ }).click();
  await page.getByRole('button', { name: 'Comprar agora', exact: true }).click();
  await expect(page).toHaveURL(/\/sacola$/);
  const limpar = sugestoesNaSacola.getByRole('button', { name: 'Limpar buscas recentes' });
  await expect(limpar).toBeVisible();
  await expect(sugestoesNaSacola.getByText(TORNEIRA, { exact: true })).toHaveCount(0);
  await limpar.click();
  await expect(limpar).toHaveCount(0);
  await expect.poll(() => historico(page)).toBeNull();

  await page.goto('/');
  await page.reload();
  expect(await historico(page)).toBeNull();
  await expect(sugestoesNaHome).toHaveCount(0);
});

test('busca continua funcionando com cookies necessários e não é armazenada', async ({ page }) => {
  await abrirVitrine(page, 'Só necessários');
  await buscar(page, 'Torneira gourmet', TORNEIRA);
  expect(await historico(page)).toBeNull();
  await page.goBack();
  await expect(page.getByRole('region', { name: 'Das suas buscas recentes', exact: true })).toHaveCount(0);
});

test('um produto de pedido pago não volta como sugestão da busca', async ({ page }) => {
  const pedidoPago: Pedido = {
    id: '10501',
    criadoEm: '2026-12-16T14:00:00.000Z',
    totalCentavos: 21400,
    pagamento: 'pix',
    pago: true,
    pagoEm: '2026-12-16T14:01:00.000Z',
    subpedidos: [
      {
        id: '10501-A',
        lojaId: 'casa-obra',
        modo: 'entrega',
        status: 'realizado',
        itens: [
          {
            produtoId: 'p6',
            nome: TORNEIRA,
            quantidade: 1,
            precoUnitarioCentavos: 21400,
            opcao: null,
            digital: null,
          },
        ],
      },
    ],
  };
  await abrirVitrine(page, 'Aceitar todos', [pedidoPago]);
  await buscar(page, 'Torneira gourmet', TORNEIRA);
  await expect.poll(() => historico(page)).toBe('["p6"]');
  await page.goBack();
  const sugestoes = page.getByRole('region', { name: 'Das suas buscas recentes', exact: true });
  await expect(sugestoes.getByRole('button', { name: 'Limpar buscas recentes' })).toBeVisible();
  await expect(sugestoes.getByText(TORNEIRA, { exact: true })).toHaveCount(0);
});
