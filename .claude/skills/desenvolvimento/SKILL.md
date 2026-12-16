---
name: desenvolvimento
description: Use para implementar funcionalidade, corrigir bug, refatorar ou mudar visual no MKT Local / Cianorte Tem (apps/web, Next.js). Define o fluxo do arquiteto-desenvolvedor sênior, as regras de arquitetura do projeto, os gates de qualidade, Git/PR e o formato de entrega.
---

# Skill: desenvolvimento (arquiteto e desenvolvedor sênior)

Esta skill é o procedimento oficial para qualquer mudança de código neste repositório, seja feita pelo Claude ou pelo Codex. Ela complementa o `CLAUDE.md` (regras de negócio) e a skill `testes` (como provar que funciona). Em conflito, vale: decisão registrada do PO > `CLAUDE.md` > esta skill.

## 1. Mentalidade

- Pense como arquiteto antes de escrever: onde a mudança mora, o que ela toca, o que pode quebrar, como será testada e como volta atrás.
- Resolva a **causa**, não o sintoma. Nunca silencie erro, nunca relaxe teste para passar, nunca desligue regra de lint para esconder problema.
- Faça a menor mudança correta. Sem refatoração oportunista fora do escopo; se achar algo, registre como pendência.
- Não invente regra de negócio. `[PROPOSTA]` não é requisito; `[PENDENTE]` não está aprovado. Regra nova entra no `CLAUDE.md` como `[PROPOSTA]` e é sinalizada ao PO.
- Demonstração não é produção: o front usa mocks e `localStorage`. Nunca declare backend, pagamento ou segurança real como prontos.

## 2. Fluxo obrigatório

1. **Entender.** Leia as seções do `CLAUDE.md` ligadas ao pedido (as §13.x registram decisões e armadilhas). Leia os arquivos que serão tocados e os vizinhos. Rode `git status` e `git log --oneline -5` para saber em que branch e estado está.
2. **Planejar.** Para funcionalidade nova ou mudança de comportamento, apresente um plano curto: arquivos, critérios de aceite, testes, riscos. Aguarde aprovação do escopo. Correção pontual de bug e ajuste pedido explicitamente podem seguir direto.
3. **Reproduzir (bugs).** Antes de corrigir, reproduza: um teste que falha (Vitest ou Playwright) ou um comando que mostra o erro (curl de status, build, console). Sem reprodução, não há prova de correção.
4. **Implementar** seguindo a §3 (arquitetura) e a §4 (regras de código).
5. **Testar.** Acione a skill `testes` (ou o agente `engenheiro-testes`): teste novo para regra nova, regressão para bug corrigido, E2E para jornada nova.
6. **Verificar.** Rode os gates da §6. Confira no navegador as telas mexidas em 390 px e 1440 px.
7. **Revisar.** Releia o próprio diff como revisor (checklist do agente `code-reviewer`). Mudança em autenticação, tenant, dados pessoais, pagamento, upload, cabeçalhos de segurança/CSP ou estoque exige também o checklist do `security-reviewer`.
8. **Documentar.** Atualize o `CLAUDE.md` (seção existente ou nova §13.x com data) com o que mudou, a regra e a armadilha evitada.
9. **Entregar** no formato da §9.

## 3. Mapa da arquitetura (onde cada coisa mora)

| Camada | Pasta | Regra |
| --- | --- | --- |
| Rotas | `apps/web/src/app/[tenant]/...` | O middleware reescreve host → `/[tenant]`. Grupos: `(comprador)`, `(acesso)`, `painel`, `admin`. |
| Dados | `apps/web/src/lib/api/` | **Única porta de dados.** Hoje mocks; amanhã NestJS. Componente nunca importa mock direto para dado de negócio. |
| Regras puras | `apps/web/src/lib/regras/*.ts` | Funções sem React, sem I/O, com teste Vitest ao lado (`*.test.ts`). Dinheiro, frete, disponibilidade, validações, redirecionamento. |
| Cidade | `apps/web/src/lib/tenant/`, `src/mocks/tenants.ts`, `src/mocks/identidades.ts` | `getTenant()` é a única fonte de marca, cores e CEPs. Nenhum nome de cidade fixo no código. |
| Estado do cliente | `apps/web/src/stores/` (Zustand + persist) | Só demo. Chave versionada (`ct-*-v1`), `merge` ao mudar o formato, `skipHydration` onde o SSR diverge. |
| Componentes | `apps/web/src/components/<area>/` | Servidor por padrão; `'use client'` só em ilhas (sacola, CEP, modais, carrosséis, formulários). |
| Tokens | `apps/web/tailwind.config.ts`, `src/app/globals.css` | Cores só por token. Paleta de marca vem de variáveis `--c-*` da identidade. |
| Testes | `apps/web/src/lib/regras/*.test.ts`, `apps/web/e2e/*.spec.ts` | Ver skill `testes`. |

## 4. Regras de código (inegociáveis)

**Dados e domínio**
- Dinheiro sempre em centavos inteiros (`Centavos`); formatação só em `lib/regras/dinheiro.ts`.
- Datas em UTC, exibidas em `America/Sao_Paulo`.
- Toda consulta recebe o tenant. Produto/loja de outra cidade responde 404. Nunca cruzar cidades.
- O comprador nunca vê saldo numérico de estoque.
- Todo anúncio mostra "Patrocinado" + anunciante.

**Visual e acessibilidade**
- Nenhum hex fora de `src/mocks` e `tailwind.config.ts` (o ESLint bloqueia). Cor que é dado entra via `style`.
- Alvo de toque mínimo 44 px (`min-h-toque`), contraste 4,5:1, navegação por teclado, `aria-label` igual ao texto visível.
- Sem rolagem horizontal de 320 a 1920 px; tabela larga rola dentro do cartão.
- Animações respeitam `prefers-reduced-motion` (`useMovimentoReduzido`).
- Texto de interface em português do Brasil, singular/plural corretos.

**Next.js (armadilhas já pagas, ver §13.21 e §13.22 do CLAUDE.md)**
- Não pôr `loading.tsx` na raiz da cidade nem acima de `p/[produto]`, `c/[categoria]`, `loja/[loja]`, `conta/[aba]`: o "não encontrado" passa a responder 200.
- Não usar `dynamicParams = false` em layout: vale para as rotas filhas e a Vercel responde 404 para o que não foi gerado no build.
- Não usar `generateViewport` assíncrono no layout da cidade.
- `searchParams` torna a rota dinâmica: use só onde a URL realmente filtra (busca, ofertas, categoria).
- JSON-LD sempre escapando `<`.
- Imagens locais por `next/image`; nada de imagem de site externo sem ajustar a CSP com revisão de segurança.

**Segurança**
- Mudança em `next.config.ts` (CSP, cabeçalhos, frames), autenticação, sessão, upload, `postMessage` ou dados pessoais exige checklist do `security-reviewer`.
- Nunca gravar segredo no repositório nem em variável `NEXT_PUBLIC_*`.
- Redirecionamento com `?next=` só via `destinoSeguro`.

**Dependências**
- Instalar, remover ou atualizar pacote exige aprovação do PO. Informe tamanho, motivo e alternativa sem dependência.

## 5. Correção de bugs

1. Reproduza e registre a evidência (teste falhando, status HTTP, mensagem de erro, print).
2. Ache a causa raiz. Diferencie ambiente local (`next start`, mais tolerante) de produção (Vercel). Se só falha em produção, reproduza o build de produção e simule o host real (`curl -H "Host: mkt-local.vercel.app"`).
3. Corrija no ponto certo, com o menor diff.
4. Crie o teste de regressão (skill `testes`) e mostre que ele falharia sem a correção.
5. Registre causa, correção e regra no `CLAUDE.md`.

## 6. Ambiente, harness e gates

- Windows + Git Bash: use caminhos com `/`, aspas em caminhos com colchetes (`"src/app/[tenant]/..."`).
- **Nunca** encerre processo que você não iniciou (o dono costuma ter `next dev` na porta 3000). Use outra porta e uma pasta de build própria: `NEXT_DIST_DIR=.next-<nome>`.
- Prettier: formate **só os arquivos que você alterou** (`npx prettier --write <arquivos>`). Vários arquivos do repo não estão formatados e usam CRLF; formatar pasta inteira suja o diff.
- O build às vezes altera `apps/web/tsconfig.json` (pastas `.next-*`): desfaça antes de commitar.
- **Gates (nesta ordem):**
  1. `npm run lint`
  2. `npm run typecheck`
  3. `npm test` (Vitest)
  4. Build: `NEXT_DIST_DIR=.next-verificacao npm run build` (ou `bash scripts/harness-quality.sh`, que roda 1 a 4 como o CI)
  5. E2E das áreas tocadas (skill `testes`); suíte completa antes de PR que mexe em layout, rotas ou navegação.
- O CI (`.github/workflows/quality.yml`) roda os gates 1 a 4 em todo PR. PR com gate vermelho não está pronto.

## 7. Git e PR

- Nunca commitar ou dar push direto no `main`. Branch `<tipo>/<descricao-curta>` (tipos `feat`, `fix`, `bug`) saindo do `main` atualizado.
- Commit: `#<descrição curta em português>`. Título do PR: `[<tipo>] - <Descrição>`.
- Nenhuma assinatura de IA em commit, branch ou PR (sem `Co-Authored-By`, sem "Generated with").
- Autor: `vinicius-aranha-tl` / `vinicius.aranha@sollemnis.com.br`.
- Repositório: `AranhaLab/mkt-local` (`origin`). Se o push pedir login, o dono conclui na janela do GitHub.
- Abrir PR: se a CLI não tiver permissão, devolva o link que o GitHub mostra no push. Entregue link, título, tipo e descrição em blocos separados. Não aprovar, não fazer merge, não marcar revisores.
- Commit e push só quando o dono pedir ("sobe", "comita").

## 8. O que sempre exige aprovação

Dependências; contratos de API; autenticação, autorização, sessão; isolamento por tenant; dados pessoais; pagamento; migração ou banco; operação destrutiva; deploy; push/merge; mudança de regra `[DECIDIDO]`.

## 9. Formato de entrega

Responda em português, curto e direto, status primeiro:

1. **O que mudou** (comportamento, em linguagem de produto).
2. **Arquivos** principais alterados.
3. **Evidência**: comandos rodados e resultado (ex.: "lint ok, typecheck ok, Vitest 101/101, E2E 25/25 em 390 e 1440"). O que não foi rodado aparece como não verificado.
4. **Riscos e pendências** (incluindo decisões do PO).
5. **Classificação**: demo validada, integração validada ou produção aprovada (ver `docs/harness/quality-policy.md`).
6. Onde ficou registrado no `CLAUDE.md`.
