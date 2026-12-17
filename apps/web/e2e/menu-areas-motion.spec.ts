import { expect, test } from '@playwright/test';
import { entrarComoLojista, primeiraVisita } from './ajuda';

test('a aba pública acompanha a página e se une ao fundo do conteúdo', async ({ page, isMobile }) => {
  await primeiraVisita(page);
  const menu = page.getByRole('navigation', { name: 'Áreas do marketplace' });
  const aba = menu.locator('[aria-current="page"]');
  await expect(aba).toHaveText('Marketplace');
  await expect(menu).toHaveCSS('position', isMobile ? 'fixed' : 'static');
  if (!isMobile) {
    const recortes = await aba.evaluate((elemento) =>
      ['::before', '::after'].map((lado) => getComputedStyle(elemento, lado).clipPath),
    );
    expect(recortes.every((recorte) => recorte.startsWith('inset('))).toBe(true);
  }
  if (isMobile) {
    // Barra colada no rodapé da tela, de ponta a ponta.
    const caixa = await menu.boundingBox();
    const tela = page.viewportSize()!;
    expect(caixa!.x).toBe(0);
    expect(Math.round(caixa!.width)).toBe(tela.width);
    expect(Math.round(caixa!.y + caixa!.height)).toBe(tela.height);
  }

  for (const nome of ['Classificados', 'Perto de mim']) {
    await menu.getByRole('link', { name: nome, exact: true }).click();
    await expect(page.getByRole('heading', { name: nome, exact: true })).toBeVisible();
    await expect(aba).toHaveText(nome);
    const visual = await aba.evaluate(
      (elemento, mobile) => ({
        fundo: getComputedStyle(elemento).backgroundColor,
        pagina: getComputedStyle(document.body).backgroundColor,
        esquerda: getComputedStyle(elemento, '::before')[
          mobile ? 'borderTopRightRadius' : 'borderBottomRightRadius'
        ],
        direita: getComputedStyle(elemento, '::after')[
          mobile ? 'borderTopLeftRadius' : 'borderBottomLeftRadius'
        ],
      }),
      isMobile,
    );
    expect(visual.fundo).toBe(visual.pagina);
    expect(visual.esquerda).toBe('18px');
    expect(visual.direita).toBe('18px');
  }
});

test('no celular, categorias, conta e sacola ficam no topo e a compra ocupa o espaço da barra no produto', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'A disposição flutuante vale para o celular.');
  await primeiraVisita(page);
  const topo = page.getByRole('banner');
  await expect(topo.getByRole('link', { name: / — início$/ })).toBeVisible();
  await expect(topo.getByRole('link', { name: 'Categorias', exact: true })).toHaveAttribute(
    'href',
    '/categorias',
  );
  await expect(topo.getByRole('link', { name: 'Entrar', exact: true })).toHaveAttribute('href', /\/entrar/);
  await expect(topo.getByRole('link', { name: /^Sacola,/ })).toHaveAttribute('href', '/sacola');
  const menu = page.getByRole('navigation', { name: 'Áreas do marketplace' });
  await expect(menu.getByRole('link')).toHaveText(['Marketplace', 'Classificados', 'Perto de mim']);
  await page.goto('/p/p1');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('button', { name: 'Adicionar', exact: true })).toBeVisible();
});

test('indicadores e gráfico do lojista mostram os valores finais com movimento reduzido', async ({
  page,
}) => {
  await entrarComoLojista(page);
  await page.goto('/painel');

  const vendas = page.locator('.kpi').filter({ hasText: 'Vendas hoje' });
  await expect(vendas.locator('[aria-hidden="true"]')).toHaveText('R$ 309,70');

  const grafico = page.getByRole('region', { name: 'Pedidos por situação' });
  const concluidos = grafico.getByRole('listitem').filter({ hasText: 'Concluídos' });
  await concluidos.scrollIntoViewIfNeeded();
  await expect(concluidos.locator('.tabular-nums [aria-hidden="true"]')).toHaveText('2');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(vendas.getByText('R$ 309,70', { exact: true })).toBeVisible();
  await expect(vendas.locator('[aria-hidden="true"]')).toHaveCount(0);
  await expect(concluidos.getByText('2', { exact: true })).toBeVisible();
  await expect(concluidos.locator('.tabular-nums [aria-hidden="true"]')).toHaveCount(0);
  await expect(concluidos.locator('[aria-hidden="true"] > div')).toHaveCSS(
    'transform',
    'matrix(0.4, 0, 0, 1, 0, 0)',
  );
});
