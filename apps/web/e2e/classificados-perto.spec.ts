import { expect, test, type Page } from '@playwright/test';
import { abrirMenu, entrarComoLojista, primeiraVisita } from './ajuda';

const COMPRADOR = {
  id: 'u-classificados',
  nome: 'Ana Souza',
  email: 'ana@exemplo.com',
  cpf: '',
  celular: '44999990000',
  marketing: false,
  endereco: null,
};

/** Usuário comum logado (não precisa ser lojista), mantendo o que já estiver salvo. */
async function entrarComoComprador(page: Page) {
  await page.evaluate((usuario) => {
    const salvo = JSON.parse(localStorage.getItem('ct-comprador-v1') ?? '{"state":{},"version":0}');
    salvo.state = { ...salvo.state, usuario };
    localStorage.setItem('ct-comprador-v1', JSON.stringify(salvo));
  }, COMPRADOR);
}

/** No celular, os filtros ficam atrás do botão "Filtros"; no computador, no menu lateral. */
async function abrirFiltros(page: Page) {
  const botao = page.getByRole('button', { name: /^Filtros/ });
  if ((await botao.isVisible()) && (await botao.getAttribute('aria-expanded')) !== 'true')
    await botao.click();
}

test('classificados: anunciar exige conta, publica com categoria e estado, gerencia em Meus anúncios', async ({
  page,
}) => {
  await primeiraVisita(page);
  await page
    .getByRole('navigation', { name: 'Áreas do marketplace' })
    .getByRole('link', { name: 'Classificados' })
    .click();
  // Sem login: "Anunciar grátis" leva para Entrar e volta para o formulário depois.
  await page.getByRole('main').getByRole('link', { name: 'Anunciar grátis' }).click();
  await expect(page).toHaveURL(/\/entrar\?next=%2Fclassificados%3Fanunciar%3D1/);

  await entrarComoComprador(page);
  await page.goto('/classificados?anunciar=1');
  const formulario = page.getByRole('form', { name: 'Novo anúncio' });
  await formulario.getByLabel('Categoria', { exact: true }).selectOption('eletronicos');
  await formulario.getByRole('button', { name: 'Quero comprar' }).click();
  await formulario.getByLabel('Título').fill('Procuro PC para edição');
  await formulario.getByLabel('Orçamento em reais (opcional)').fill('2.400,00');
  await formulario.getByLabel('Bairro').fill('Centro');
  await formulario.getByLabel('Descrição').fill('Computador para edição de fotos e vídeos.');
  await expect(formulario.getByLabel('WhatsApp com DDD')).toHaveValue('44999990000');
  await formulario.getByRole('checkbox').check();
  // Produto sem estado não publica.
  await formulario.getByRole('button', { name: 'Publicar grátis' }).click();
  await expect(formulario.getByRole('alert')).toContainText('novo ou usado');
  await formulario.getByRole('button', { name: 'Usado' }).click();
  await formulario.getByRole('button', { name: 'Publicar grátis' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Anúncio publicado' })).toBeVisible();

  await page.reload();
  await page.getByLabel('Buscar nos classificados').fill('edicao');
  await abrirFiltros(page);
  await page.getByLabel('Procura-se').check();
  const anuncio = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Procuro PC para edição' }) });
  await expect(anuncio).toContainText('Até R$ 2.400,00');
  await expect(anuncio).toContainText('Usado');
  await expect(anuncio).toContainText('Seu anúncio');
  await expect(anuncio.getByRole('link', { name: /Conversar no WhatsApp/ })).toHaveAttribute(
    'href',
    'https://wa.me/5544999990000',
  );

  // Meus anúncios: pausar tira da lista pública; excluir remove de vez.
  await page.goto('/conta/anuncios');
  const meu = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Procuro PC para edição' }) });
  await meu.getByRole('button', { name: 'Pausar Procuro PC para edição' }).click();
  await expect(meu).toContainText('Pausado');
  await page.goto('/classificados?q=edicao');
  await expect(page.getByRole('heading', { name: 'Procuro PC para edição' })).toHaveCount(0);
  await page.goto('/conta/anuncios');
  page.once('dialog', (dialog) => dialog.accept());
  await meu.getByRole('button', { name: 'Excluir Procuro PC para edição' }).click();
  await expect(meu).toHaveCount(0);
  await expect(page.getByText('Você ainda não anunciou')).toBeVisible();
});

test('classificados: Serviços e Produtos com subcategorias, localização e as duas faixas patrocinadas', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.6703, longitude: -52.6089 });
  await primeiraVisita(page);
  await page.goto('/classificados');
  await expect(page.locator('[data-anuncio="CL1"]')).toContainText('Patrocinado');
  await expect(page.locator('[data-anuncio="CL2"]')).toContainText('Patrocinado');
  await abrirFiltros(page);
  const menu = page.getByRole('navigation', { name: 'Categorias dos classificados' });
  const produtos = await menu.getByRole('button', { name: /^Produtos/ }).boundingBox();
  const faixa = menu.getByRole('group', { name: 'Valor (R$)' });
  await expect(faixa.getByLabel('Mínimo')).toBeVisible();
  await expect(faixa.getByLabel('Máximo')).toBeVisible();
  expect((await faixa.boundingBox())?.y).toBeGreaterThanOrEqual(produtos!.y + produtos!.height);
  // Subcategorias aparecem ao abrir o grupo.
  await expect(menu.getByRole('button', { name: /Reformas e reparos/ })).toHaveCount(0);
  await menu.getByRole('button', { name: /^Serviços/ }).click();
  await expect(page.getByRole('heading', { name: 'Sofá 3 lugares de veludo verde' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Banho e tosa com busca em casa' })).toBeVisible();
  await menu.getByRole('button', { name: /Reformas e reparos/ }).click();
  await expect(page.getByRole('heading', { name: 'Pintura residencial e comercial' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Banho e tosa com busca em casa' })).toHaveCount(0);
  await expect(
    page.getByRole('article').filter({ hasText: 'Pintura residencial e comercial' }),
  ).toContainText('Oferece serviço');

  // Localização atual: mais perto primeiro, com a distância no cartão.
  await menu.getByRole('button', { name: /^Todas/ }).click();
  await page.getByRole('button', { name: 'Usar minha localização' }).click();
  await expect(page.getByText('você está perto de Zona 03')).toBeVisible();
  await expect(page.getByRole('article').first()).toContainText('Zona 03');
  await expect(page.getByRole('article').first()).toContainText(/≈ 0 km/);
  await page.getByLabel('Distância').selectOption('2');
  await expect(page.getByRole('heading', { name: 'Casa 3 quartos com quintal' })).toHaveCount(0);
});

test('perto de mim: pesquisa pela busca geral e ordena oficinas pelo GPS', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.6513, longitude: -52.6084 });
  await primeiraVisita(page);
  await page.goto('/busca?q=oficinas');
  await page.getByRole('link', { name: 'Buscar estabelecimentos' }).click();
  await expect(page.getByLabel('O que você procura?')).toHaveValue('oficinas');
  await expect(page.getByText('3 estabelecimentos')).toBeVisible();
  await page.getByRole('button', { name: 'Usar minha localização' }).click();
  await expect(page.getByText('Distâncias aproximadas em linha reta')).toBeVisible();
  const lista = page.locator('main ol');
  await expect(lista.getByRole('listitem').first()).toContainText('Auto Center Horizonte');
  await expect(lista.getByRole('listitem').first()).toContainText('0 km');
  const mapa = page.getByRole('region', { name: 'Mapa de localização' });
  await mapa.getByRole('button', { name: 'Mostrar Garagem Dois Irmãos no mapa' }).click();
  await expect(mapa.getByRole('button', { name: 'Mostrar Garagem Dois Irmãos no mapa' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('link', { name: 'Abrir no mapa' })).toHaveAttribute('href', /directions/);
});

test('perto de mim: ícone da atividade, rota pelas ruas e mapa grande', async ({ page, context }) => {
  // Serviço de rota simulado: o teste não depende do servidor público do OSRM.
  let consultas = 0;
  await page.route('https://router.project-osrm.org/**', (rota) => {
    consultas++;
    return rota.fulfill({
      json: {
        code: 'Ok',
        routes: [
          {
            distance: 3240,
            duration: 425,
            geometry: {
              coordinates: [
                [-52.6084, -23.6513],
                [-52.607, -23.655],
                [-52.6054, -23.6612],
              ],
            },
          },
        ],
      },
    });
  });
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.6513, longitude: -52.6084 });
  await primeiraVisita(page);
  await page.goto('/perto?q=oficina');
  const mapa = page.getByRole('region', { name: 'Mapa de localização' });
  await expect(
    mapa.getByRole('button', { name: 'Mostrar Oficina Avenida no mapa' }).locator('svg'),
  ).toBeVisible();
  // Sem localização, nada é consultado.
  expect(consultas).toBe(0);
  await page.getByRole('button', { name: 'Usar minha localização' }).click();
  await mapa.getByRole('button', { name: 'Mostrar Oficina Avenida no mapa' }).click();
  await expect(page.getByText('3,2 km · 8 min de carro')).toBeVisible();
  await expect(mapa.locator('polyline')).toHaveCount(2);

  await page.getByRole('button', { name: 'Ver mapa grande' }).click();
  const grande = page.getByRole('dialog', { name: /Mapa grande: Oficina Avenida/ });
  await expect(grande).toBeVisible();
  await expect(grande.getByText('3,2 km · 8 min de carro')).toBeVisible();
  await expect(grande.locator('polyline')).toHaveCount(2);
  await grande.getByRole('button', { name: 'Voltar para a lista' }).click();
  await expect(grande).toHaveCount(0);
  await page.getByRole('button', { name: 'Ver mapa grande' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('localização da matriz: guarda GPS, entra no diretório e limpa ao mudar endereço', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.6599, longitude: -52.6051 });
  await primeiraVisita(page);
  await entrarComoLojista(page);
  await page.goto('/painel/cadastro');
  await page.getByRole('button', { name: /Unidade/ }).click();
  await page.getByLabel('Rua', { exact: true }).fill('Avenida de Teste');
  await page.getByLabel('Número', { exact: true }).fill('150');
  await page.getByLabel('Atividade do estabelecimento').fill('Costura rápida');
  await page.getByRole('button', { name: 'Usar GPS da unidade' }).click();
  await expect(page.getByText(/Ponto marcado/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Ponto marcado/)).toBeVisible();
  await abrirMenu(page);
  const visivel = page.getByRole('switch', { name: 'Loja visível no marketplace' });
  if ((await visivel.getAttribute('aria-checked')) !== 'true') await visivel.click();
  await page.goto('/perto?q=costura');
  await expect(page.getByRole('listitem').filter({ hasText: 'Avenida de Teste' })).toContainText(
    'Costura rápida',
  );
  await page.goto('/painel/cadastro');
  await page.getByLabel('Número', { exact: true }).fill('160');
  await expect(page.getByText(/Ponto marcado/)).toHaveCount(0);
  await page.goto('/perto?q=costura');
  await expect(page.getByRole('heading', { name: 'Nenhum estabelecimento encontrado' })).toBeVisible();
});

test('localização da filial: marca no mapa e só lista após aprovação', async ({ page }) => {
  await primeiraVisita(page);
  await entrarComoLojista(page);
  await page.goto('/painel/loja');
  await page.getByRole('button', { name: 'Adicionar filial' }).click();
  const filial = page.getByRole('form', { name: 'Nova unidade' });
  await filial.getByLabel('Nome da unidade').fill('Filial Vistoria');
  await filial.getByLabel('CEP', { exact: true }).fill('87200-000');
  await filial.getByLabel('Endereço (rua e número)').fill('Avenida de Teste, 200');
  await filial.getByLabel('Bairro', { exact: true }).fill('Centro');
  await filial.getByLabel('Atividade do estabelecimento').fill('Vistoria veicular');
  await filial.getByRole('button', { name: /^Marcar no mapa/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(filial.getByText(/Ponto marcado/)).toBeVisible();
  await filial.getByRole('button', { name: 'Enviar para análise' }).click();
  await page.goto('/perto?q=vistoria');
  await expect(page.getByRole('heading', { name: 'Nenhum estabelecimento encontrado' })).toBeVisible();
  await page.goto('/painel/loja');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Filial Vistoria' })
    .getByRole('button', { name: 'Simular aprovação' })
    .click();
  await page.goto('/perto?q=vistoria');
  await expect(page.getByRole('listitem').filter({ hasText: 'Filial Vistoria' })).toContainText(
    'Avenida de Teste, 200',
  );
});
