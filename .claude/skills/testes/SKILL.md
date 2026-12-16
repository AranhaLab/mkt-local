---
name: testes
description: Use para criar, ajustar, rodar ou analisar testes no MKT Local / Cianorte Tem: Vitest das regras puras, Playwright das jornadas (390 px e 1440 px), acessibilidade com axe, regressão de bug e verificação do site publicado. Define padrões, comandos, tratamento de falha intermitente e o relatório de evidência.
---

# Skill: testes (engenheiro de testes)

Procedimento oficial de testes deste repositório, para o Claude e para o Codex. Teste aqui serve para **provar comportamento de negócio** descrito no `CLAUDE.md`, não para subir número de cobertura.

## 1. Pirâmide do projeto

| Nível | Ferramenta | Onde | O que prova |
| --- | --- | --- | --- |
| Regra pura | Vitest | `apps/web/src/lib/regras/<regra>.test.ts` | Frete, dinheiro, disponibilidade, validações, redirecionamento, anúncios, kits, estoque CSV, pós-venda, prévia de acesso. |
| Jornada | Playwright | `apps/web/e2e/<area>.spec.ts` | Fluxos do comprador, lojista e admin no build de produção em modo demo, em **celular-390** e **desktop-1440**. |
| Acessibilidade | Playwright + axe | `apps/web/e2e/acessibilidade.spec.ts` | WCAG 2.1 AA sem violação grave ou crítica; alvos de toque de 44 px no celular. |
| Publicação | curl / navegador | site publicado | Status HTTP das rotas-chave depois do deploy (ex.: `/p/p1` 200, `/p/naoexiste` 404). |

Regra de bolso: lógica nova em `lib/regras` → Vitest. Tela ou fluxo novo → Playwright nos dois tamanhos. Rota nova → entra na lista do `acessibilidade.spec.ts`. Bug corrigido → teste de regressão no nível mais baixo que reproduz o bug.

## 2. Fluxo

1. Leia o pedido, as seções do `CLAUDE.md` envolvidas e os critérios de aceite. Liste os comportamentos a provar, incluindo bordas e caminhos de erro.
2. Veja os testes existentes da área (`grep` no `e2e/` e em `lib/regras/`) para reaproveitar padrão e helpers.
3. Escreva ou ajuste os testes (padrões nas §3 e §4).
4. Rode primeiro só os testes da área; depois a suíte que o risco exige (§5).
5. Se falhar, diagnostique (§6) antes de mexer em qualquer coisa.
6. Entregue o relatório (§8).

## 3. Vitest (regras puras)

- Um arquivo de teste por regra, ao lado dela. `describe` com o nome da regra em português; `it` descrevendo o comportamento ("bloqueia retirada fora da cidade").
- Teste entrada → saída, sem React, sem `localStorage`, sem rede.
- Cubra: caso feliz, limites (0, mínimo, máximo, arredondamento de centavos), entrada inválida e regra do PO citada no `CLAUDE.md`.
- Dinheiro sempre em centavos; datas com fuso `America/Sao_Paulo` explícito.
- Lacunas conhecidas para cobrir quando a área for mexida: `classificados.ts`, `localizacao.ts` (`distanciaEmKm`, `procurarTexto`), `vitrineLocal.ts`, `cadastro.ts`, `pedidos.ts`.

## 4. Playwright (jornadas)

**Estrutura**
- Use os helpers de `e2e/ajuda.ts`: `primeiraVisita` (modal de CEP e cookies), `entrarComoLojista` (sessão do painel), `abrirMenu` (menu recolhido do painel/admin no celular), `aviso` (toast). Helper novo e reutilizável vai para esse arquivo.
- Estado inicial por `page.addInitScript` com `localStorage` (padrão já usado nos specs). Cada teste é independente: não dependa da ordem nem de estado de outro teste.
- Os dois projetos (`celular-390`, `desktop-1440`) rodam o mesmo teste. Se a tela muda entre eles, trate as duas formas (ex.: alternar "Configurar"/"Prévia" só se o botão estiver visível).

**Seletores**
- Prefira `getByRole` e `getByLabel` com o texto visível; `exact: true` quando houver ambiguidade.
- Restrinja ao conteúdo com `page.getByRole('main')` quando o texto também aparece no letreiro de ofertas, no cabeçalho ou no rodapé.
- Não use seletor por classe CSS para comportamento. Exceção aceita: conferir estilo calculado de um elemento marcado de propósito (ex.: `.acesso-form-personalizado`).
- Hex em teste é dado, não estilo: use `// eslint-disable-next-line no-restricted-syntax` na linha.

**Espera e estabilidade**
- Nada de `waitForTimeout` para esperar UI. Use `expect(...).toBeVisible()`, `toHaveURL`, `toHaveAttribute`.
- Iframe: `page.frameLocator('iframe[title^="..."]')`.
- Animação: o projeto respeita `prefers-reduced-motion`; se o teste depende de posição ou valor final, emule `reducedMotion: 'reduce'` ou espere o valor final.
- Sem serviço externo, sem dado real, sem e-mail ou WhatsApp real.

**Status HTTP**
- Isolamento e 404: `const r = await page.goto('/p/p1'); expect(r?.status()).toBe(404)` no host da outra cidade (`http://maringa.localhost:3200`).

## 5. Como rodar

| Objetivo | Comando (em `apps/web`) |
| --- | --- |
| Regras | `npx vitest run` (ou `npm test` na raiz) |
| Uma área | `npx playwright test e2e/<area>.spec.ts --reporter=line` |
| Só um tamanho | `--project=celular-390` ou `--project=desktop-1440` |
| Só o que falhou | `npx playwright test --last-failed --reporter=line` |
| Suíte completa | `npx playwright test --reporter=line` (cerca de 10 a 12 min) |
| Gates do CI | `bash scripts/harness-quality.sh` (na raiz) |

- O Playwright gera o build de produção em `.next-e2e` e sobe na porta **3200** (`reuseExistingServer` fora do CI). Não rode duas suítes ao mesmo tempo.
- Depois do build, desfaça a mudança automática em `apps/web/tsconfig.json` se aparecer.
- Rode a suíte completa antes de PR que mexe em layout, cabeçalho, navegação, rotas, middleware ou `next.config.ts`.

## 6. Quando um teste falha

1. Leia o erro e o `test-results/<teste>/error-context.md` (tem o snapshot da página).
2. Classifique:
   - **Defeito no produto:** o comportamento quebrou. Corrija o produto (skill `desenvolvimento`), nunca o teste.
   - **Teste desatualizado:** a regra mudou por decisão registrada. Ajuste o teste e cite a seção do `CLAUDE.md`.
   - **Intermitente:** passa ao rodar de novo sem mudança. Rode uma vez com `--last-failed`; se passar, registre como intermitente no relatório e no `CLAUDE.md` (§13.19 lista os conhecidos). Nunca aumente timeout ou adicione `retry` para esconder.
   - **Ambiente:** porta ocupada, build antigo, servidor caído. Resolva o ambiente sem encerrar processo de outra pessoa.
3. Se a falha já existia antes da sua mudança, prove (rode no `main` ou explique a causa) e reporte separadamente.

## 7. Verificação do site publicado

Depois de deploy na Vercel (`mkt-local.vercel.app`), confira por status HTTP: home, categoria, um produto, uma loja, entrar, painel (200) e um produto e uma loja inexistentes (404). O servidor local é mais tolerante que a Vercel; a prova final de rotas é no site publicado.

## 8. Relatório de evidência

Em português, status primeiro:
1. **Resultado:** aprovado, reprovado ou parcial.
2. **Executado:** comandos e números (ex.: "Vitest 101/101; Playwright 63 passaram, 3 pulados, 0 falhas, em 390 e 1440").
3. **Testes criados ou alterados**, com o comportamento que cada um prova.
4. **Falhas**: classificação (§6) e evidência.
5. **Não verificado** (ex.: leitor de tela manual, site publicado, outros navegadores).
6. **Classificação:** demo validada (mocks e `localStorage`), integração validada ou produção aprovada. Testes deste projeto hoje validam **demo**, nunca pagamento ou backend real.
