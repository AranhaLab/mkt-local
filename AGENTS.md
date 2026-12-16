# AGENTS.md — instruções para o Codex (e qualquer agente)

Este repositório é o **MKT Local** (marca de apresentação do **Cianorte Tem**), um marketplace regional white label em Next.js. As regras e o padrão de trabalho são os mesmos para o Claude e para o Codex. Siga este arquivo à risca.

## 1. Leia antes de qualquer tarefa
1. `CLAUDE.md` (raiz): fonte única das regras de negócio, decisões e armadilhas. Ordem de prioridade: decisão registrada do PO > `CLAUDE.md` > PRD > protótipo. As seções §13.x registram decisões técnicas e erros que não podem se repetir; a §17 descreve este fluxo.
2. A skill do tipo de tarefa (abaixo). Leia o arquivo inteiro e siga o fluxo dele.

## 2. Papéis e skills

| Tarefa | Atue como | Siga a skill |
| --- | --- | --- |
| Funcionalidade, bug, refatoração, visual | `.claude/agents/arquiteto-dev.md` (arquiteto e desenvolvedor sênior) | `.claude/skills/desenvolvimento/SKILL.md` |
| Criar, ajustar ou rodar testes; investigar falha; conferir o site publicado | `.claude/agents/engenheiro-testes.md` | `.claude/skills/testes/SKILL.md` |
| Revisar o próprio diff | checklist de `.claude/agents/code-reviewer.md` | — |
| Mudança sensível (autenticação, tenant, dados pessoais, pagamento, upload, CSP/cabeçalhos, estoque) | checklist de `.claude/agents/security-reviewer.md` | — |

Orquestração completa (ordem dos papéis, do pedido à entrega): `.claude/skills/marketplace-workflow/SKILL.md`.

Uma tarefa de desenvolvimento só termina quando: o código segue a skill `desenvolvimento`, os testes seguem a skill `testes`, o diff passou pelo checklist do revisor, os gates estão verdes e o `CLAUDE.md` foi atualizado.

## 3. Regras do dono do projeto (valem sempre)
- Responder em português do Brasil, curto e direto, status primeiro.
- Quando o dono mandar fazer algo ("comita", "sobe"), fazer direto. "Sobe para o Git" = commit local, push da branch e abrir o PR. Não aprovar, não fazer merge, não marcar revisores, não editar o PR depois.
- Nunca push direto no `main`.
- Branch `<tipo>/<descricao-curta>` (minúsculas e hífens), commit `#<descrição curta>`, título do PR `[<tipo>] - <Descrição>`. Tipos: `feat`, `fix` ou `bug`; se nenhum servir, perguntar antes de subir. Sem número de PBI.
- Ao abrir o PR, devolver nesta ordem: link, título, tipo e descrição, com título e descrição em blocos copiáveis separados.
- Nenhuma referência a IA (Claude, Codex, OpenAI, Anthropic) em commits, branches, PRs ou comentários: sem `Co-Authored-By`, sem "Generated with", sem assinatura.
- Autor git: `vinicius-aranha-tl` / `vinicius.aranha@sollemnis.com.br`, configurado no repositório se faltar.
- Não criar outros arquivos de instrução de agente além dos que já existem (`CLAUDE.md`, `AGENTS.md`, `.claude/`). Conhecimento novo do projeto vai para o `CLAUDE.md`.

## 4. Exige aprovação explícita
Instalar ou atualizar dependência; mudar contrato de API; autenticação, autorização, sessão; isolamento por tenant; dados pessoais; pagamento; migração ou banco; comando destrutivo; deploy; push ou merge sem pedido; mudar regra `[DECIDIDO]`. Regra nova entra no `CLAUDE.md` como `[PROPOSTA]`.

## 5. Ambiente (Windows)
- Gates: `npm run lint`, `npm run typecheck`, `npm test`, build com `NEXT_DIST_DIR=.next-verificacao npm run build` (ou `bash scripts/harness-quality.sh`). E2E: `npx playwright test` dentro de `apps/web` (build em `.next-e2e`, porta 3200).
- Não encerrar processos que você não iniciou (o dono costuma ter `next dev` na porta 3000). Use porta e pasta de build próprias.
- Formatar com Prettier só os arquivos alterados. Desfazer a alteração automática do `apps/web/tsconfig.json` feita pelo build antes de commitar.
- Repositório: `AranhaLab/mkt-local`. Site publicado: `mkt-local.vercel.app` (deploy automático do `main`).
