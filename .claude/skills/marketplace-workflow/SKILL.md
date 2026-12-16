---
name: marketplace-workflow
description: Use ao planejar, implementar, testar ou revisar qualquer mudança no MKT Local / Cianorte Tem. Orquestra o arquiteto-dev (skill desenvolvimento), o engenheiro-testes (skill testes) e os revisores, do pedido até a entrega.
---

# Fluxo supervisionado (orquestração)

Este é o ponto de entrada. Ele decide quem faz o quê; o "como" está nas skills `desenvolvimento` e `testes`.

## Papéis

| Papel | Arquivo | Skill | Quando |
| --- | --- | --- | --- |
| Arquiteto e desenvolvedor sênior | `.claude/agents/arquiteto-dev.md` | `desenvolvimento` | Funcionalidade, bug, refatoração, visual. |
| Engenheiro de testes | `.claude/agents/engenheiro-testes.md` | `testes` | Criar e rodar testes, investigar falhas, conferir o site publicado. |
| Revisor de código (apoio) | `.claude/agents/code-reviewer.md` | — | Depois de toda mudança funcional, somente leitura. |
| Revisor de segurança (apoio) | `.claude/agents/security-reviewer.md` | — | Autenticação, tenant, dados pessoais, pagamento, upload, CSP/cabeçalhos, estoque. |

## Sequência

1. **Entender:** ler o `CLAUDE.md` (decisões `[DECIDIDO]`, `[PROPOSTA]`, `[PENDENTE]`) e o estado do Git. Proposta não vira requisito.
2. **Planejar:** para funcionalidade nova ou mudança de comportamento, plano curto com arquivos, critérios de aceite, testes e riscos; aguardar aprovação do escopo. Dentro do escopo aprovado, implementar, testar e corrigir sem pedir aprovação a cada arquivo.
3. **Implementar:** `arquiteto-dev` seguindo a skill `desenvolvimento`.
4. **Testar:** `engenheiro-testes` seguindo a skill `testes` (Vitest para regra, Playwright em 390 e 1440 para jornada, regressão para bug).
5. **Corrigir:** falha classificada como defeito volta para o `arquiteto-dev`; repetir 3 e 4 até verde.
6. **Revisar:** `code-reviewer` sempre; `security-reviewer` quando sensível.
7. **Gates:** lint, typecheck, Vitest, build (`bash scripts/harness-quality.sh`) e E2E da área; suíte completa quando mexer em layout, rotas ou navegação.
8. **Documentar:** `CLAUDE.md` atualizado (seção §13.x com data).
9. **Entregar:** resumo, evidência, riscos, decisões pendentes e classificação (demo, integração ou produção). Commit, push e PR só quando o dono pedir.

## Sempre exige aprovação específica
Dependências, contratos de API, autenticação e autorização, isolamento por tenant, dados pessoais, pagamentos, migrações e banco, comandos destrutivos, deploy, push e merge.

## Estado do produto
O front Next.js usa mocks e estado local; o back-end NestJS/PostgreSQL é planejado, não implementado. Testes validam a demonstração, não a operação real.
