# MKT Local / Cianorte Tem — visão completa da plataforma e regras de negócio

Fonte única de verdade para quem desenvolve, testa ou decide (pessoa ou IA). Atualize este arquivo sempre que uma regra mudar. Quando houver conflito, a ordem de prioridade é: **decisão registrada do PO > este arquivo > PRD "Tem Logo Ali" v0.2 > protótipo**.

Legenda: **[DECIDIDO]** regra confirmada · **[PROPOSTA]** usada na demonstração, precisa de aprovação · **[PENDENTE]** sem definição (ver seção 12).

**Como ler**

| Quero saber | Seção |
| --- | --- |
| O que é a plataforma, áreas, o que já funciona e o que é simulado | 1 |
| Como cada cidade tem a sua marca | 2 e 3 |
| Quem acessa o quê | 4 |
| Comprar, pagar, acompanhar, avaliar, conversar | 5.1 a 5.8 |
| Classificados (pessoa para pessoa) | 5.9 |
| Perto de mim (mapa e rota) | 5.10 |
| LGPD e direitos do consumidor | 6 |
| Painel do lojista | 7.1 a 7.10 |
| Administração da plataforma | 7.11 |
| Estoque e API aberta | 8 |
| Publicidade: vagas, preços, lances, arte | 9 |
| Dados, API e pendências | 10, 11 e 12 |
| Implementação, histórico de decisões e armadilhas técnicas | 13 |
| Infraestrutura, segurança, origem de regras, agentes | 14 a 17 |

As seções 1 a 12 descrevem a **regra vigente**. A seção 13 guarda o detalhe de implementação e o histórico em ordem de data; se um trecho antigo de lá divergir das seções 1 a 12, valem as seções 1 a 12. A numeração é citada no código, nos testes e nas skills: não renumere.

---

## 1. Visão

- Marketplace **regional e white label**. Primeira cidade: **Cianorte Tem** (Cianorte/PR). Depois: Maringá Tem, Campo Mourão Tem, Curitiba Tem etc. **[DECIDIDO]**
- Para apresentações a investidores, sócios e clientes, o sistema se chama **MKT Local**; a marca Cianorte Tem fica guardada para o lançamento (§2 e §13.20). **[DECIDIDO]**
- Público: comércio geral da cidade (moda, construção, cama/mesa/banho, móveis, mercado, eletrônicos etc.), não só vestuário. **[DECIDIDO]**
- Parceria com associações comerciais locais (em Cianorte: ACIC) para adesão e divulgação. **[DECIDIDO]** Condições comerciais **[PENDENTE]**.
- Referência de experiência: Mercado Livre (navegação, vitrines, anúncios entre seções), mas com identidade da cidade, menos poluição visual e foco em "loja do vizinho".
- O PRD "Tem Logo Ali" (Escadio, v0.2) é insumo: o nome do produto passa a ser `<Cidade> Tem`.

### 1.1 As áreas da plataforma

| Área | Para quem | O que faz | Rota |
| --- | --- | --- | --- |
| **Marketplace** | Comprador | Compra de produtos das lojas da cidade, com entrega ou retirada | `/` |
| **Classificados** | Qualquer pessoa | Anúncio gratuito de produto ou serviço; negociação direta pelo WhatsApp | `/classificados` |
| **Perto de mim** | Qualquer pessoa | Mapa de comércio e serviços da cidade, com distância e rota | `/perto` |
| **Conta** | Comprador | Pedidos, downloads, conversas, anúncios, endereços, favoritos, privacidade | `/conta` |
| **Painel do lojista** | Loja e equipe | Produtos, estoque, pedidos, anúncios pagos, financeiro, loja | `/painel` |
| **Administração** | Operadora da plataforma | Aprovações, moderação, categorias, regras, auditoria | `/admin` |

Quem vende onde:
- **Marketplace:** só estabelecimento com CNPJ aprovado.
- **Classificados:** pessoas comuns, sem CNPJ. A plataforma não intermedeia pagamento nem entrega.
- **Perto de mim:** é diretório, não vende. Mostra unidades de lojas aprovadas e visíveis com o ponto marcado no mapa.

### 1.2 Como a plataforma ganha dinheiro

| Fonte | Regra | Situação |
| --- | --- | --- |
| Comissão sobre vendas | Percentual uniforme, só sobre produtos (nunca sobre o frete) | Percentual **[PENDENTE: PO-03]**; 10% ilustrativo |
| Publicidade | 9 vagas pagas por período (§9) | Valores **[PROPOSTA]** |
| Classificados | Publicar é grátis; a receita vem das faixas CL1 e CL2 | Valores **[PROPOSTA]** |
| Banner das telas de acesso | Pode ser patrocinado, com identificação do anunciante | Sem contratação nem cobrança ainda **[PENDENTE]** |

A taxa do provedor de pagamento (2% ilustrativos) não é receita da plataforma: é custo descontado da loja.

### 1.3 O que existe hoje e o que é simulado

O repositório é uma **demonstração de front-end**. Não há back-end, banco, pagamento nem integração reais.

| Assunto | Hoje | Na versão real |
| --- | --- | --- |
| Catálogo, lojas e preços | Dados fictícios em `src/mocks`: 11 categorias, 8 lojas e 74 produtos em Cianorte; Maringá sem lojas | API e banco por cidade |
| Sacola, pedidos, painel, admin, conversas, classificados | Salvos no navegador (`localStorage`); outro aparelho não vê | Servidor |
| Login do comprador e do lojista | Qualquer e-mail válido entra; a administração abre sem login | Sessão em cookie `httpOnly` e papel conferido no servidor |
| Pagamento | Botões "Simular pagamento" e "Simular aprovação" (só em modo demo) | Provedor com split e webhook |
| Distância do frete | Fixa em 3,4 km na vitrine; calculada a partir do CEP no trajeto de teste do painel | Rota real pelas ruas |
| API de estoque, webhooks e chave | Só apresentação, com exemplos | Serviço real (§8) |
| Rota no mapa | Serviço público de demonstração (OSRM) | Provedor contratado, chamado pelo back-end |
| E-mail, WhatsApp e notificações | Não são enviados | **[PENDENTE: PO-09]** |
| Seguir loja, convidar equipe, exportar ou excluir dados | Só mostram confirmação na tela | Serviço real |

Decisões do painel e do admin que **ainda não chegam à vitrine do comprador**: suspensão e selo de outras lojas (a suspensão já vale no Perto de mim), raio máximo e horário de corte da logística, pausa manual de estoque e compra de produto criado no painel.

### 1.4 Glossário

| Termo | Significado |
| --- | --- |
| Tenant | Uma cidade, com marca, domínio, lojas e dados próprios |
| Empresa / Unidade | A pessoa jurídica / cada endereço (matriz ou filial) que vende |
| Pedido / Subpedido | A compra inteira / a parte de cada loja (`10501-A`, `10501-B`) |
| Reserva de segurança | Unidades guardadas para o balcão, fora da venda online |
| Vaga | Espaço publicitário com posição, formato e preço definidos |
| Campanha / Criativo | A contratação de uma vaga / a peça exibida nela |
| Loja oficial / Indicada | Selo por documentação / selo automático por volume de pedidos |
| Operadora | Empresa que administra a plataforma na cidade |

## 2. White label (multi-cidade)

- Cada cidade é um **tenant** com: `slug`, `nome`, `marca`, `logo`, `paleta`, `uf`, `cepPadrao`, `acento` (cor da etiqueta), `associacao`, `slogan`, `cepsAtendidos`, `dominios`, fundo das telas de acesso, dados da operadora (razão social, CNPJ, endereço) e encarregado de dados (DPO).
- Iguais em todas as cidades: layout, tipografia, verde de "loja local", pesponto e o formato da etiqueta.
- Muda por cidade: nome, cor do acento (tirada da bandeira da cidade), paleta, associação parceira, textos institucionais e base de CEPs.
- **[DECIDIDO pelo PO 27/11/2026] Identidade visual por cidade:** nome do sistema, logo (texto + etiqueta) e paleta vêm de uma identidade (`src/mocks/identidades.ts`). Hoje Cianorte se apresenta como **MKT Local**; a identidade **Cianorte Tem** aprovada pela cidade fica guardada para o lançamento (§13.20).
- **A cidade é definida pelo domínio:** domínio exato cadastrado → subdomínio → cidade padrão (`DEFAULT_TENANT`). Ver §13.4.
- **Isolamento:** lojas, produtos, pedidos, conversas, classificados e anúncios pertencem a um tenant. Nenhuma consulta cruza tenants. Produto ou loja de outra cidade responde 404.
- As categorias do marketplace nascem iguais em todas as cidades e podem ser ajustadas por cidade em Admin › Categorias (§7.11).
- No back-end, a configuração vem de `GET /v1/tenant`, resolvida pelo domínio.
- **Cidades cadastradas:** Cianorte (CEPs 87200 a 87209, associação ACIC) e Maringá (87000 a 87009, dados provisórios e sem lojas, só para provar o white label).
- **[PENDENTE]** A seção "Direto das confecções · Capital do Vestuário" da home é identidade de Cianorte e está fixa no código; outra cidade precisa do próprio destaque.

## 3. Identidade visual (tokens)

Valores da identidade **Cianorte Tem** (guardada para o lançamento; é também a paleta padrão do CSS). A identidade em uso hoje, **MKT Local** (chumbo, cinza e vermelho), está na §13.20.

| Token | Hex | Uso |
| --- | --- | --- |
| marinho | #14213D | cabeçalho, rodapé, títulos, item ativo |
| azul (ação) | #1F4FA3 | botões, links, foco |
| azul-névoa | #EEF2FA | fundos de apoio |
| acento (Cianorte) | #D7263D | etiqueta "Tem", ofertas e alertas (pouco) |
| verde | #177A4E | "Loja de Cianorte", entrega, sucesso |
| linho | #F7F6F2 | fundo da página |
| grafite | #1A1F2B | texto (secundário #4A5468) |

- Fontes: **Outfit** (títulos e preços) e **Inter** (interface).
- A cultura de "capital do vestuário" entra pela **forma**: o "Tem" é uma etiqueta de roupa, e o **pesponto tracejado** (`.stitch`) marca cartões, anúncios e destaques.
- **Não usar** o escudo nem o leão do Cianorte FC (marca do clube). Usar as cores é livre.
- Mídia de produto: **moda 4:5**, demais categorias **1:1**, vídeo **9:16**. A galeria tem ordem configurável. **[DECIDIDO no PRD]**
- Acessibilidade é regra: contraste 4,5:1, alvo de toque de 44 px, navegação por teclado, respeito a "reduzir movimento" e nenhuma página com rolagem lateral de 320 a 1920 px (§13.5 e §13.14).

## 4. Perfis e acesso

| Perfil | Acessa |
| --- | --- |
| Visitante | Toda a vitrine, busca, produto, lojas, sacola, Classificados e Perto de mim. **Não precisa de login para navegar** nem para abrir o checkout |
| Comprador | Tudo do visitante + concluir compra, pedidos, downloads, conversas, avaliações, endereços, favoritos, privacidade |
| Anunciante de classificado | É o comprador com conta. **Não precisa ser lojista** |
| Lojista (responsável) | Painel da própria empresa e unidades: produtos, estoque, pedidos, anúncios, cadastro, equipe |
| Equipe do lojista | Mesmo painel, com permissões por área **[PENDENTE: matriz]** |
| Admin do marketplace | Aprovação de lojas, moderação, categorias, telas de acesso, financeiro, regras, auditoria |
| Associação parceira | Relatórios de adesão dos associados **[PROPOSTA]** (sem tela ainda) |

- **O que exige login:**

| Ação | Exige |
| --- | --- |
| Navegar, buscar, montar sacola, ver o resumo do checkout, chamar um anunciante dos Classificados | Nada |
| Avançar ao pagamento, ver pedido e conta, conversar, avaliar, publicar classificado | Conta de comprador |
| Qualquer tela de `/painel` | Conta de lojista (login próprio em `/lojista/entrar`) |
| Qualquer tela de `/admin` | Papel admin (na demonstração, aberta) |

- As contas de comprador e de lojista são separadas, com telas de entrada e cadastro próprias.
- Depois de entrar, a pessoa volta para a tela de onde saiu. Só caminhos do próprio site são aceitos (§13.6.1). **[DECIDIDO]**
- Autorização **sempre no servidor**, por recurso: comprador A não vê pedidos de B; equipe de uma empresa não vê outra, nem por URL nem por API (PRD-01).
- Empresa, estabelecimento (unidade/filial) e usuário são entidades diferentes. Uma empresa pode ter várias unidades, cada uma com **cadastro e aprovação próprios**; unidade não aprovada não vende (PRD-02).
- **Permissões da equipe por área:** Pedidos, Produtos, Estoque, Financeiro, Anúncios e Equipe. O responsável tem todas e não pode perdê-las. Papéis de exemplo: Atendimento (Pedidos, Estoque) e Marketing (Produtos, Anúncios).

## 5. Jornada do comprador

### 5.1 Navegação
- **Home**, nesta ordem: carrossel patrocinado (H1), atalhos de categoria, faixa de confiança, sugestões das buscas recentes (se permitidas), **Mais vendidos**, anúncio em faixa (M1), **Melhores preços** (com produto patrocinado C1), vitrine "Direto das confecções" (identidade local), **Em alta** (1º item patrocinado), dupla de anúncios (M2), **Lojas da cidade** e chamada para lojistas.
- Cada **categoria** tem página própria com a mesma lógica: banner de topo (K1), subcategorias, Mais vendidos, Melhores preços, todos os produtos com filtros e anúncio lateral (L1).
- **Categorias atuais:** Moda e vestuário · Casa e construção · Cama, mesa e banho · Móveis e decoração · Mercado · Celulares e eletrônicos · Esporte e lazer · Beleza e saúde · Infantil · Livros e digitais · Pet.
- **Ordenação:** mais vendidos (padrão), menor preço, maior desconto. **Filtros rápidos:** chega hoje, retirada na loja, lojas oficiais.
- **Filtros laterais:** subcategoria, preço, marca, loja, característica e atributos (ex.: Material, Tamanho), com contagem. Dentro de um atributo, as opções somam (OU); entre atributos diferentes, restringem (E); características marcadas precisam existir todas no produto. Ficam na URL e podem ser compartilhados (§13.8 e §13.16).
- **Busca** por nome do produto, categoria ou loja. A página de busca não é indexada.
- **Sugestões das buscas recentes:** aparecem na home e na sacola só para quem aceitou todos os cookies, inclusive visitantes. O navegador guarda até 32 IDs de produtos por cidade (até 12 por busca), nunca o texto digitado, e mostra até 8. Ficam de fora produto indisponível, já na sacola ou já comprado. "Limpar buscas recentes" ou revogar os cookies apaga tudo (§13.26).
- **[DECIDIDO pelo PO 16/12/2026]** Mobile/PWA: cabeçalho com marca, acesso à conta, CEP, busca, categorias, favoritos e sacola. A **barra inferior** reúne Marketplace, Classificados e Perto de mim, com a aba ativa voltada para o conteúdo acima. No celular ela fica fixa e colada no rodapé da tela, de ponta a ponta (não flutua mais): o conteúdo se esmaece numa faixa de 28 px acima dela e a aba ativa se une à página, o mesmo efeito das abas do computador. Depois do rodapé do site há uma faixa na cor da página (`h-bottom-nav`) para o esmaecido não cair sobre o rodapé escuro. Na página de produto, a barra dá lugar à barra de compra fixa.
- No computador, as três áreas são abas abaixo do cabeçalho, e o botão "Categorias" abre o mega menu. Ao lado dele corre o letreiro de ofertas (vaga T1).

### 5.2 Localização e cobertura (PRD-03, PRD-09)
- **Primeira visita:** um modal pergunta "Onde você quer receber?" (cidade + CEP), sem bloquear a navegação. Sem resposta, vale o CEP padrão da cidade.
- O CEP orienta as ofertas. A área atendida é definida pelos 5 primeiros dígitos. Fora da cobertura, a compra é **bloqueada também por acesso direto** (URL do produto).
- Trocar o CEP sinaliza itens incompatíveis, e o checkout revalida.
- **Entrega:** frete = distância **pelas ruas** (rota real) × tarifa por km da loja, com mínimo de R$ 6. Na demonstração a distância é fixa (3,4 km). **[PROPOSTA]**
- **Frete grátis por loja [PROPOSTA]:** cada loja define (ou não) um valor mínimo, conta só o subtotal dela e o custo é dela. A sacola mostra "Faltam R$ X para frete grátis nesta loja".
- **Retirada:** grátis, só quando a cidade do comprador é a mesma da unidade, sem limite de km. Ampliar a entrega não amplia a retirada.
- **Produto digital:** sem frete, sem endereço e sem depender do CEP. **[PROPOSTA]**

### 5.3 Produto
- **Tipos:** simples, com variações, kit fechado, kit aberto ("monte o seu") e digital.
- O comprador **nunca vê o saldo numérico**; vê Disponível, Últimas unidades ou Indisponível.
- **[PROPOSTA]** "Últimas unidades" quando o disponível para venda (§8) é menor ou igual ao estoque mínimo do lojista.
- Variações obrigatórias precisam ser escolhidas antes de adicionar (PRD-05). O botão "+" do cartão leva à página quando há variação.
- **Kits** têm ao menos dois produtos distintos da mesma loja e consomem o estoque dos componentes.
    - **Fechado:** composição e preço fixos; a disponibilidade é a pior entre os componentes.
    - **Aberto [PROPOSTA]:** o comprador escolhe entre o mínimo e o máximo definidos pela loja; preço = soma dos escolhidos − desconto do kit (0% a 50%), arredondado no fim. O cartão mostra "a partir de".
- Galeria de até 20 mídias, na ordem do lojista; a 1ª é a capa.
- Mostrar sempre a identificação do fornecedor: nome, CNPJ e endereço da loja (Decreto 7.962/2013).
- Mostrar frete estimado, retirada e direito de arrependimento na própria página.
- **Selos [DECIDIDO no PRD]:**
    - **Loja oficial:** registro de marca + cartão CNPJ + contrato social, sem volume mínimo.
    - **Indicada:** automática, com ≥ 100 pedidos em um dia; mantém com média diária ≥ 100 nos últimos 6 meses (revisão semestral).

### 5.4 Sacola e checkout (PRD-06)
- O visitante monta a sacola e pode abrir o checkout sem conta. **O login e o cadastro acontecem no checkout**, no bloco Contato, com a sacola e o endereço já digitado mantidos. A identificação é obrigatória para avançar ao pagamento.
- Sacola **multiloja**, agrupada por loja. Frete por loja. Cada loja escolhe entrega ou retirada separadamente.
- Até 10 unidades por item. Adicionar abre a sacola lateral. Kits abertos com escolhas diferentes são itens diferentes.
- Checkout em 3 etapas: **Entrega → Pagamento → Revisão**, com o resumo (miniaturas, quantidades, subtotal, frete e total) sempre à vista.
- **Para avançar da Entrega:** estar identificado, todas as lojas atenderem o endereço e, se houver entrega, CEP, rua, número e bairro preenchidos. Pedido só com retirada ou só digital não exige endereço. O frete só entra no total quando o endereço está completo.
- CPF para a nota fiscal na etapa Pagamento. Cada loja emite a nota da sua parte.
- A compra gera **pedido principal + subpedidos por estabelecimento** (ex.: 10501-A, 10501-B), guardando nome e preço do momento da compra.
- O servidor **revalida** preços, disponibilidade e cobertura ao confirmar. Clicar duas vezes não cria dois pedidos (chave de idempotência).
- Antes de pagar, mostrar o **resumo das condições**: arrependimento em 7 dias, prazo contado após a confirmação do pagamento, garantia legal e link da política de privacidade.

### 5.5 Pagamento (PRD-07)
- Pix e cartão de crédito. Provedor **[PENDENTE: PO-03]**, com suporte a split (loja/plataforma).
- Pix: código válido por 30 minutos **[PROPOSTA]**. Cartão: parcelamento conforme o provedor (1 a 3 vezes é só ilustração).
- Dados do cartão vão direto ao provedor (tokenização). **Nunca armazenar número nem CVV.**
- Webhook de confirmação **idempotente**: evento repetido não duplica cobrança, baixa de estoque nem efeito financeiro.
- Só pagamento confirmado libera o avanço operacional, o chat, a avaliação e o download.
- Comissão uniforme **só sobre produtos**; o frete pertence ao lojista; a taxa do provedor incide uma vez sobre o valor cobrado e é descontada do lojista. Líquido da loja = produtos + frete − comissão − taxa. Percentuais **[PENDENTE]**.

### 5.6 Estados do pedido (por subpedido)
- Entrega: realizado → pagamento confirmado → em separação → pronto para envio → saiu para entrega → entregue.
- Retirada: realizado → pagamento confirmado → em separação → pronto para retirada → retirado.
- Digital: realizado → pagamento confirmado → entregue (arquivo liberado).
- `cancelado` encerra o subpedido: fecha o chat e impede a avaliação. O fluxo de cancelamento não tem tela **[PENDENTE: PO-04]**.
- Financeiro e operação são dimensões separadas. Cada loja avança só a sua parte, um passo por vez. Análise administrativa bloqueia o avanço e exige motivo e auditoria.
- Pós-venda (cancelamento, devolução, reembolso parcial/total, chargeback) **[PENDENTE: PO-04]**.

### 5.7 Conta
- Abas: Meus dados, Pedidos, Downloads, Conversas, Meus anúncios, Endereços, Favoritos, Privacidade e dados, Sair.
- Editar o cadastro **não altera** dados históricos de pedidos. A recompra consulta preço e disponibilidade atuais.
- O endereço é salvo na primeira compra com entrega.

### 5.8 Depois da compra: conversa, download e avaliação
- **Chat (PRD-13):** uma conversa por subpedido, só entre o comprador e aquela loja. **[PROPOSTA]** Abre com o pagamento confirmado, continua depois da entrega e fecha se o pedido for cancelado. Texto até 1000 caracteres; imagem JPG, PNG ou WebP até 5 MB. Aviso fixo para não enviar cartão nem senha.
- **Downloads (PRD-15):** liberados no pagamento. **[PROPOSTA]** Até 5 downloads em 30 dias contados do pagamento; depois, falar com a loja. O link real é temporário e privado.
- **Avaliação da loja [DECIDIDO]:** nota inteira de 1 a 5 e comentário opcional de até 500 caracteres, após o pagamento do subpedido e se ele não estiver cancelado. Uma avaliação por comprador e subpedido, sem edição.
- A loja e seus produtos mostram três números separados: média das notas, quantidade de avaliações e quantidade de **itens vendidos** (unidades, não valor). Volume de vendas não é atestado de confiança.

### 5.9 Classificados
Detalhes de tela em §13.25.

- **[DECIDIDO pelo PO]** Para pessoas comuns, de **produto e serviço**. Publicar é gratuito. O marketplace continua sendo das lojas.
- **Sem intermediação:** não há sacola, pagamento, entrega, comissão nem garantia da plataforma. O interessado chama o anunciante pelo WhatsApp. Comprador não precisa de conta para ver nem para chamar.
- **Anunciar exige conta** de comprador.
- **Dois grupos [DECIDIDO]:**

| Serviços (o que a pessoa faz) | Produtos (o que muda de dono) |
| --- | --- |
| Reformas e reparos | Bolos, doces e marmitas |
| Limpeza e diaristas | Veículos |
| Beleza e estética | Imóveis |
| Aulas e cursos | Eletrônicos |
| Fretes e mudanças | Casa e móveis |
| Pets: banho, tosa e cuidados | Moda e acessórios |
| | Esporte e lazer |
| | Animais e acessórios |
| | Outros |

- **Campos do anúncio:**

| Campo | Regra |
| --- | --- |
| Categoria | Obrigatória |
| Tipo | Oferta ou procura. O rótulo muda: "Oferece serviço / Procura serviço", "À venda / Procura-se", "Sob encomenda" para comida |
| Estado do item | Novo ou Usado, obrigatório em produtos; não existe em serviços nem em comida |
| Título | 4 a 80 caracteres |
| Descrição | 10 a 600 caracteres |
| Bairro | Obrigatório; **nunca o endereço** |
| Valor | Opcional; em branco vira "a combinar" |
| WhatsApp | Obrigatório, com DDD; vem preenchido da conta |
| Foto | Opcional, uma, JPG/PNG/WebP até 650 KB (limite da demonstração) |

- **Filtros:** grupo e categoria, valor mínimo e máximo, negociação, estado do item, bairro, distância e busca por texto. Com faixa de valor, "a combinar" fica de fora.
- **Distância:** com a localização autorizada, ordena do mais perto para o mais longe e permite limitar a 2, 5 ou 10 km. É em linha reta até o centro aproximado do bairro. Bairro desconhecido vai para o fim e sai quando há limite. A posição não é guardada.
- **Ciclo do anúncio:** publicado → pausado ↔ reativado → excluído (com confirmação). Só o autor gerencia, em Conta › Meus anúncios. Pausado nunca aparece na lista pública.
- **Publicidade:** faixas CL1 (topo) e CL2 (depois dos 6 primeiros anúncios), para lojas, com o selo "Patrocinado" (§9).
- **[PENDENTE] Antes de abrir ao público:** moderação, denúncia, itens proibidos (inclusive as regras para venda de animais), limite de anúncios por pessoa, expiração, foto em armazenamento privado e proteção do telefone.

### 5.10 Perto de mim
Detalhes de tela em §13.23.

- **[DECIDIDO pelo PO]** Mapa e lista de comércio e serviços da cidade (oficina, mercado, farmácia, restaurante, igreja etc.), com busca por nome, atividade ou bairro. Funciona sem localização.
- **Quem aparece:** unidade de loja **aprovada e visível**, com endereço e ponto no mapa da própria cidade. Filial precisa estar aprovada. Loja oculta ou suspensa sai. Há também exemplos fictícios.
- O ícone vem da atividade informada; atividade sem regra vira sacola.
- O lojista marca o ponto por GPS ou no mapa; mudar o endereço apaga o ponto.
- **Distância** em linha reta, do mais perto para o mais longe. **Não tem relação com o frete.**
- **Rota de carro** pelas ruas, com distância e tempo sem trânsito, para destino a até 50 km. Se o serviço falhar, mostra a distância em linha reta. Há mapa em tela cheia.
- **Privacidade:** a posição só é pedida depois do toque em "Usar minha localização" e só sai do aparelho para calcular a rota.
- **[PENDENTE]** Provedor de rotas e de mapa contratado para produção; inclusão de serviços que não vendem no marketplace (hoje só existem como exemplo).

## 6. LGPD e Código de Defesa do Consumidor

- **Cadastro:** nome e sobrenome, CPF com dígito válido (para nota fiscal), e-mail, celular com DDD, senha (mín. 8 caracteres, com letras e números **[PROPOSTA]**). Checkboxes **não pré-marcados**:
    - aceite de Termos de Uso + Política de Privacidade (obrigatório);
    - declaração de 18 anos ou mais (obrigatório);
    - ofertas por e-mail/WhatsApp (opcional e separado).
- Registrar o **consentimento** com data/hora, versão dos termos aceita e IP.
- Bases legais: execução de contrato (compra, entrega, nota), obrigação legal (fiscal), legítimo interesse (antifraude) e consentimento (marketing, cookies de medição e anúncios).
- Cada loja recebe **só os dados necessários** para atender o seu subpedido.
- **Banner de cookies** com "Aceitar todos" e "Só necessários". A escolha é alterável em Conta › Privacidade. As sugestões por busca dependem de "Aceitar todos".
- **Localização:** só com toque da pessoa, usada na tela e nunca salva (§5.9 e §5.10).
- **Classificados:** o WhatsApp do anunciante é público por escolha dele; o endereço nunca é pedido.
- **Central de privacidade:** baixar meus dados (portabilidade, em até 15 dias), corrigir, excluir conta (mantendo o que a lei exige, como notas fiscais) e revogar consentimentos. Mostrar o contato do encarregado (DPO) **[PENDENTE]**.
- **CDC:**
    - direito de arrependimento em 7 dias (art. 49);
    - garantia legal de 90 dias;
    - identificação do fornecedor;
    - resumo do contrato antes de finalizar;
    - confirmação imediata do pedido;
    - atendimento eletrônico (chat pós-compra, PRD-13).
- **Publicidade:** todo anúncio leva o rótulo "Patrocinado" e o nome do anunciante, e as peças passam por moderação (CDC e CONAR).
- Os textos jurídicos atuais são **provisórios**. A versão final é do jurídico.

## 7. Lojista e administração

### 7.1 Adesão
1. **Acesso:** em "Quero vender", o lojista cria o login (loja, CNPJ, responsável, e-mail, celular, senha e termos) e já entra no painel com a loja em rascunho e oculta.
2. **Cadastro em 6 etapas**, com salvamento automático e retomada de onde parou:

| Etapa | Exige |
| --- | --- |
| Empresa | CNPJ válido, razão social, nome fantasia; IE opcional |
| Responsável | Nome e sobrenome, CPF válido, e-mail, celular |
| Unidade | CEP, rua, número, bairro; horário, atividade e ponto no mapa |
| Recebimento | Conta conectada **no provedor de pagamento** (split) |
| Documentos | Cartão CNPJ obrigatório; contrato social e registro de marca só para o selo Loja oficial. PDF, JPG ou PNG até 5 MB |
| Revisão | Aceite do Contrato do Lojista |

3. **Análise** pela administração, em até 2 dias úteis **[PROPOSTA]**.

- Status: `rascunho` → `em_analise` → `aprovada` | `reprovada` | `suspensa`. **[PROPOSTA]** Reprovação sempre com motivo visível ao lojista.
- Antes da aprovação, o lojista pode montar produtos e estoque, mas nada aparece na vitrine.
- **Logo da loja:** no cadastro, o lojista pode selecionar uma imagem JPG, PNG ou WebP de até 2 MB, visualizar e salvar. Na demonstração, a imagem é reduzida e guardada no navegador por cidade e loja, aparecendo na vitrine, no painel e nos anúncios. No back-end, a logo deve ser armazenada por estabelecimento e disponibilizada pela API.

### 7.2 Loja visível
- Interruptor **"Loja visível no marketplace"**. Só pode ser ligado com status `aprovada`.
- Desligar oculta a vitrine e os produtos, mas **pedidos em andamento continuam**.

### 7.3 Produtos e moderação (PRD-04)
- Tipos: simples, com variações, kit e digital (download, sem cursos em vídeo).

| Muda **na hora** | Vai para a **moderação** |
| --- | --- |
| Preço, preço "de", estoque (inclusive por opção), estoque mínimo | Nome, fotos, descrição, categoria; **[PROPOSTA]** marca, características, atributos, variações, composição do kit e arquivo digital |

- Produto novo só aparece depois de aprovado. Durante a análise de uma alteração, a vitrine mostra a versão publicada.
- Aprovar conteúdo **não restaura** preço ou estoque antigos. Reprovar mantém a versão publicada e mostra o motivo ao lojista.
- **Regras do cadastro:**

| Campo | Regra |
| --- | --- |
| Nome | 3 a 120 caracteres |
| Descrição | Até 2000 caracteres |
| Características | Até 10 |
| Preço | Maior que zero; o preço "de" precisa ser maior que o de venda |
| SKU | Único por loja, até 40 letras, números, ponto, hífen ou sublinhado; cada opção de variação tem o seu |
| GTIN/EAN | Opcional, com dígito verificador |
| Variações | Ao menos 2 opções com nomes diferentes |
| Kit | Ao menos 2 produtos distintos da própria loja; desconto do kit aberto de 0% a 50% |
| Mídias | 1 a 20, ao menos uma foto, texto alternativo em todas |
| Arquivos **[PROPOSTA]** | Foto até 10 MB, vídeo MP4/WebM até 50 MB, digital PDF/EPUB/ZIP até 200 MB |

- **Preço comparado (PRD-18):** ao digitar o preço, o lojista vê se está abaixo, dentro ou acima das ofertas equivalentes. Só aparece com GTIN válido, é informativo e não bloqueia.

### 7.4 Entrega e operação
- A loja oferece entrega, retirada ou as duas (ao menos uma).
- Tarifa por km até R$ 20 e distância máxima de 1 a 50 km, padrão 10 km. **[PROPOSTA]**
- Frete grátis a partir de um valor: opcional, pago pela loja.
- **Horário de corte** (padrão 15h, horário de São Paulo): pago até o corte sai hoje; depois, amanhã. Mudar o corte só afeta novas compras. Calendário e fórmula de prazo **[PENDENTE: PO-05]**.
- **Trajeto de teste:** o lojista digita um CEP e confere distância, frete e prazo.
- **Filiais:** cada uma tem endereço, horário, atividade e ponto no mapa, entra em análise e só vende depois de aprovada.

### 7.5 Visão geral
- Situação da loja, vendas do dia, pedidos a separar, visitas, estoque baixo, avaliações, pedidos por situação e pedidos recentes.
- O bloco "O que precisa da sua atenção" fica em destaque: pedidos para separar, estoque baixo, conteúdo em moderação e lances. **[DECIDIDO]**

### 7.6 Pedidos e conversas
- Filtros: Todos, A separar, Concluídos. A loja vê e avança só os seus subpedidos, seguindo §5.6.
- Pedido sem pagamento confirmado ou em análise administrativa não avança.
- Conversas: só as dos subpedidos da própria loja, com contagem de não lidas (§5.8).

### 7.7 Financeiro
- Vendas, comissão, taxa, líquido e extrato por pedido, por mês.
- **Disponível para saque:** pedidos entregues ou retirados. **A liberar:** pagos e ainda não concluídos. Prazos reais dependem do provedor.
- Estornos e devoluções entram como lançamentos negativos **[PENDENTE: PO-04]**.
- Limite da demonstração: os pedidos fictícios do painel não separam produto e frete, por isso a tela calcula a comissão sobre o total. A regra continua sendo **só sobre produtos**, como no financeiro do admin.

### 7.8 Vitrine da loja
- Personalização **só para lojas Oficiais e Indicadas**. Perdeu o selo, a página volta ao padrão e os módulos ficam guardados.
- Módulos ordenáveis: banner horizontal, mosaico (até 4 imagens), produtos em carrossel ou em grade, categorias da loja e vídeo vertical. Sem HTML, CSS ou JavaScript. Mídias passam por moderação.
- A home da cidade é da plataforma; espaço nela só por anúncio.

### 7.9 Equipe
- Cada pessoa tem login próprio e vê só as áreas liberadas (§4). Ações sensíveis (preço, estoque, repasse, equipe) ficam na auditoria.

### 7.10 Estoque e anúncios
- Estoque: §8. Anúncios pagos: §9.

### 7.11 Administração da plataforma
Detalhes de tela em §13.11, §13.15 (categorias), §13.16 e §13.18 (telas de acesso).

- Cada cidade tem a sua administração.
- **Toda decisão que nega, bloqueia, revoga ou muda regra exige motivo** (mínimo de 10 caracteres **[PROPOSTA]**) e vai para a **auditoria**: quem, quando, ação, alvo e motivo. Registros não são editáveis.

| Tela | Regras |
| --- | --- |
| Visão geral | Vendas pagas, comissão, lojas ativas, pedidos e pendências |
| Lojas › Cadastros | Aprovar só com cartão CNPJ e contrato aceito |
| Lojas › Lojas | Suspender (some da vitrine; pedidos em andamento continuam) e reativar. Conceder Loja oficial só com os 3 documentos; Indicada é automática |
| Lojas › Filiais | Aprovar ou reprovar cada unidade |
| Categorias | Criar, editar e excluir categorias e subcategorias |
| Moderação | Produtos novos, alterações editoriais, artes de anúncio e frases do letreiro |
| Pedidos | Todos os subpedidos da cidade; colocar em análise (bloqueia o avanço) e liberar |
| Financeiro | Repasse por loja: produtos, frete, comissão, taxa e líquido |
| Telas de acesso | Textos, cores, fundo e banner das 4 telas de entrada e cadastro, com prévia |
| Regras | Comissão de 0% a 30% **[PROPOSTA]**, válida para pedidos novos. CEPs, frete mínimo e taxa só para leitura |
| Auditoria | Busca nos registros |

- **Categorias:** nome com ao menos 2 caracteres e sem repetição (ignora maiúsculas e acentos). O identificador não muda ao renomear, o que preserva links. Não dá para excluir categoria ou subcategoria em uso: antes é preciso reclassificar os itens.
- **Banner das telas de acesso:** imagem, texto, link interno ou HTTPS e período. Se for patrocinado, o anunciante é obrigatório.
- **Ainda não existe [PENDENTE]:** cupons e frete grátis da plataforma (PO-08), notificações (PO-09), curadoria da home, logística por transportadora (PO-05) e moderação de classificados.

## 8. Estoque e API aberta

**Objetivo:** o comprador nunca comprar algo que a loja física já vendeu.

- **Modos de sincronização:**
    - **Manual:** o lojista ajusta saldo e mínimo no painel, inclusive por opção de variação.
    - **Planilha:** CSV com as colunas `sku` e `quantidade`, separadas por `;` ou `,`. A quantidade (inteira, não negativa) **substitui** o saldo. SKU desconhecido, repetido ou vazio, ou quantidade inválida, recusa o arquivo inteiro. O painel também exporta o CSV.
    - **API aberta:** o sistema da loja empurra o saldo.
- **Reserva de segurança:** unidades de cada produto guardadas para o balcão. Hoje a loja define um valor único, aplicado a todos os seus produtos.
    - Disponível para venda = saldo − reserva − reservas de pedidos não entregues.
- **Pausar a venda** deixa o produto Indisponível sem apagar o saldo. Zerar ou pausar não exclui o cadastro.
- Kit e produto digital não têm estoque próprio.
- **Reserva de estoque no checkout:** ao criar o pedido, reservar; ao confirmar o pagamento, baixar; ao expirar ou cancelar, liberar. Kits e itens avulsos somam a demanda por produto. Compra concorrente **não gera saldo negativo** (lock/transação).
- Um SKU é único por loja. O lojista usa o **mesmo SKU** do sistema da loja física.
- **Endpoints** (autenticação por chave da API da loja, `Authorization: Bearer`):

| Método | Rota | Descrição |
| --- | --- | --- |
| PUT | `/v1/lojas/{lojaId}/estoque/{sku}` | Atualiza o saldo de um SKU. Body `{ saldo, atualizadoEm }`. Exige `Idempotency-Key`. Ignora atualização com `atualizadoEm` mais antigo que o último aplicado. |
| POST | `/v1/lojas/{lojaId}/estoque/lote` | Atualiza vários SKUs. Body `{ itens: [{ sku, saldo }] }`. Resposta por item (aplicado/erro). |
| GET | `/v1/lojas/{lojaId}/estoque/{sku}` | Saldo, reservado e disponível. |
| GET | `/v1/lojas/{lojaId}/estoque/{sku}/reservas` | Reservas de pedidos em aberto. |

- **Webhooks para o sistema da loja:** `pedido.pago`, `pedido.cancelado`, `pedido.devolvido`. Assinados com HMAC, com retentativas exponenciais e registro de entregas.
- **Chave da API:** mostrada por inteiro só uma vez; "gerar nova" revoga a anterior em 24 h.
- **Painel:** última sincronização, falhas nas últimas 24 h e histórico de movimentações (reabastecimento, ajuste manual, saída automática por venda).
- **Rate limit [PROPOSTA]:** 60 req/min por loja; lote de até 500 itens.
- Na demonstração, só os modos Manual e Planilha funcionam de fato, no navegador. API, chave e webhooks são apresentação.

## 9. Publicidade (anúncios)

- Só loja do marketplace compra vaga. A loja escolhe num **mapa do site**, separado por página inicial, categoria e classificados.
- **[DECIDIDO]** As vagas K1 e L1 são vinculadas à categoria de atuação da loja, cada uma com sua contratação e período.
- **[DECIDIDO]** H1 é um carrossel automático com até quatro anunciantes, controles manuais e pausa.
- **[DECIDIDO]** A demonstração mostra criativos com imagem no topo e na lateral de todas as categorias de Cianorte. O anúncio de móveis "Sala nova até o Natal" continua visível como destaque adicional, inclusive nas demais categorias. As demais peças de categoria usam lojas com produtos naquela categoria.
- **[DECIDIDO]** Cada anunciante da demonstração tem identidade fictícia nos anúncios. As fotos ficam visíveis com um véu neutro uniforme por padrão; o degradê continua disponível para peças que o solicitarem.

### 9.1 Mapa de vagas

| Vaga | Onde | Compra | Desktop | Celular | Rotação | Tabela/dia **[PROPOSTA]** |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | Carrossel do topo da home | Lance | 1200×400 | 800×600 | até 4 | R$ 2.000 |
| M1 | Faixa entre Mais vendidos e Melhores preços | Direta | 1200×180 | 800×300 | até 2 | R$ 500 |
| M2 | Dupla antes de Lojas | Direta | 2× 580×240 | 800×330 | até 2 | R$ 500 |
| C1 | Produto patrocinado em Melhores preços/Em alta | Direta | mídia do produto | mídia do produto | até 3 | R$ 12 |
| K1 | Topo de cada categoria | Direta | 1200×300 | 800×400 | até 3 | R$ 28 |
| L1 | Lateral da categoria (no celular, após o 6º produto) | Direta | 300×600 | 800×300 | até 2 | R$ 18 |
| T1 | Letreiro da barra do topo, em todas as páginas da vitrine | Direta | texto até 80 caracteres | igual | até 8 | R$ 150 |
| CL1 | Topo dos Classificados | Direta | 1200×220 | 800×300 | até 2 | R$ 300 |
| CL2 | Meio dos Classificados, após os 6 primeiros anúncios | Direta | 1200×180 | 800×300 | até 2 | R$ 150 |

- Todos os valores e a forma de compra aguardam confirmação comercial. C1, K1 e L1 ainda estão na escala da primeira tabela, bem abaixo das demais: rever juntos.
- **Situação da vaga:** Livre, Em lance ou Ocupada. Vaga ocupada pode ser reservada para o próximo período. Sem anunciante, a K1 mostra o convite "Anuncie no topo de <categoria>".
- **Arquivo:** JPG, PNG ou WebP até 500 KB, com textos a 40 px das bordas. Há um modelo pronto para quem não tem arte.
- **Rótulo:** todo anúncio exibe "Patrocinado" + logo ou sigla + nome da loja, num selo que o lojista não edita. Anúncio não pode poluir a navegação: no máximo um bloco de anúncio entre duas seções de produtos.

### 9.2 Tempo e preço **[PROPOSTA]**
- **Unidades:** horas (mínimo 6, máximo 72), dias (1 a 30), semanas (1 a 4) ou 1 mês. **Teto: 30 dias por contratação.**
- **Valor de tabela:** hora = 8% da diária; semana = 7 × diária; mês = 30 × diária. Quanto mais tempo, maior o total.
- **Ao fim do período:** quem ocupa tem preferência de renovação pelo mesmo valor até 48 h antes do fim; senão, a vaga volta para a disputa.

### 9.3 Compra, lance e campanha **[PROPOSTA]**
- **H1 só por lance; as demais só por compra direta**, pelo valor de tabela.
- **Lance:** em disputa, mínimo = lance atual + R$ 2/dia; sem disputa, o valor de tabela. Ganha o maior lance por dia; em empate, o mais antigo. Só paga quem vence.
- **A arte só é enviada depois da compra**, e fica vinculada à loja. **[DECIDIDO]**
- **Estados da campanha:**

| Estado | Significa | Próximo |
| --- | --- | --- |
| `lance_ativo` | Lance vencendo | `aguardando_arte` ou `lance_superado` |
| `lance_superado` | Perdeu a disputa, sem cobrança | fim |
| `aguardando_arte` | Espaço garantido (lance vencido ou compra direta) | `arte_em_analise` |
| `arte_em_analise` | Na moderação da plataforma | `no_ar` ou `reprovada` |
| `reprovada` | Com motivo; pode reenviar | `arte_em_analise` ou reembolso, se não reenviar antes do início |
| `no_ar` | Exibida | `encerrada` |
| `encerrada` | Período terminou | fim |

- **Arte:** "Foto + texto" (título até 40 caracteres, apoio até 70, botão de uma lista fixa) ou "Arte pronta" (com texto alternativo de 5 a 120 caracteres). Imagem que precise ser ampliada mais de 1,3× é recusada. Clique leva à loja ou à categoria dela. Editor em §13.12.
- **Letreiro (T1):** só a frase e o destino, com a mesma moderação.
- **Moderação confere:** texto legível, sem promessa enganosa (CDC e CONAR) e destino correto.

## 10. Modelo de dados (entidades mínimas)

| Grupo | Entidades |
| --- | --- |
| Plataforma | `Tenant`, `Categoria`, `Subcategoria`, `ConfigTelaAcesso`, `Auditoria` |
| Pessoas | `Usuario`, `Consentimento`, `Endereco`, `Favorito` |
| Lojas | `Empresa`, `Estabelecimento` (unidade, com atividade e ponto no mapa), `MembroEquipe`, `DocumentoEmpresa`, `Selo`, `ModuloVitrine`, `AvaliacaoLoja` |
| Catálogo | `Produto`, `Variacao`, `AtributoProduto`, `ComponenteKit`, `Midia`, `ArquivoDigital`, `ModeracaoConteudo` |
| Estoque | `Estoque` (por SKU/unidade), `MovimentoEstoque`, `ReservaEstoque`, `ChaveApi`, `WebhookEndpoint`, `EntregaWebhook` |
| Compra | `Sacola`, `ItemSacola`, `Pedido`, `Subpedido`, `ItemPedido`, `EventoPedido`, `AnaliseAdministrativa`, `Pagamento`, `EventoPagamento`, `Repasse`, `Download` |
| Conversa | `Conversa` (uma por subpedido), `Mensagem` |
| Publicidade | `VagaAnuncio`, `TabelaPrecoVaga`, `Lance`, `Campanha`, `CriativoAnuncio` |
| Classificados | `Classificado` (autor, categoria, tipo, estado, bairro, situação), `Bairro` (centro aproximado), `Denuncia` **[PENDENTE]** |

- Tudo pertence a um tenant.
- Valores monetários sempre em **centavos (inteiro)**.
- Datas em **UTC** no banco, exibidas em `America/Sao_Paulo`.
- Subpedido guarda uma **cópia** dos dados da unidade e do comprador no momento da compra.
- Avaliações são agregadas por tenant e estabelecimento, com uma por comprador e subpedido.

## 11. Contratos de API que o front espera (rascunho)

| Front (arquivo/rota) | Endpoint |
| --- | --- |
| Cidade | `GET /v1/tenant` |
| Home | `GET /v1/vitrine/home` (seções + anúncios ativos por vaga), `GET /v1/vitrine/letreiro` |
| Categoria | `GET /v1/categorias`, `GET /v1/categorias/{id}/vitrine?ord=&f=&cep=` |
| Busca | `GET /v1/produtos?q=&cat=&ord=&cep=&pagina=` |
| Produto | `GET /v1/produtos/{id}?cep=` (inclui disponibilidade, frete e retirada para o CEP) |
| Loja | `GET /v1/lojas`, `GET /v1/lojas/{id}` |
| Sacola | `GET/PUT /v1/sacola` (por sessão anônima; funde com a do usuário no login) |
| Checkout | `POST /v1/checkout/cotacao`, `POST /v1/pedidos` (Idempotency-Key) |
| Pagamento | `POST /v1/pedidos/{id}/pagamento`, `POST /v1/webhooks/pagamento` |
| Conta | `POST /v1/auth/cadastro`, `POST /v1/auth/entrar`, `POST /v1/auth/sair`, `GET /v1/me`, `GET /v1/me/pedidos`, `POST /v1/me/privacidade/exportar`, `POST /v1/me/privacidade/excluir` |
| Classificados | `GET/POST/PATCH/DELETE /v1/classificados`, `GET /v1/me/classificados`, `GET /v1/vitrine/classificados` (CL1 e CL2) |
| Lojista | `POST /v1/auth/lojista/entrar` |
| Painel | `GET /v1/painel/resumo`, `GET/PATCH /v1/painel/pedidos`, `GET/POST/PATCH /v1/painel/produtos`, `PATCH /v1/painel/loja` (visível), `POST /v1/painel/cadastro` |
| Anúncios | `GET /v1/anuncios/vagas`, `POST /v1/anuncios/lances`, `POST /v1/anuncios/contratacoes`, `POST /v1/anuncios/criativos` |
| Admin | `/v1/admin/*` (papel admin e tenant conferidos no servidor) |

**A definir com o back-end:** avaliações, conversas em tempo real, link temporário de download, pontos do Perto de mim, rota pelo servidor, categorias e telas de acesso.

## 12. Pendências (do PRD, seção 9)

| ID | Pendência |
| --- | --- |
| PO-01 | Lojas e cidades do piloto |
| PO-02 | Orçamento e data-alvo |
| PO-03 | Provedor de pagamento e percentual de comissão |
| PO-04 | Políticas de pós-venda |
| PO-05 | Base de CEPs, calendário e fórmula de prazo |
| PO-06 | Fiscal |
| PO-07 | Equivalência de produtos, chat, digitais e permissões |
| PO-08 | Cupons e frete grátis |
| PO-09 | Sessões, canais e retenção de dados |

**Pendências surgidas na demonstração:**

| Assunto | O que falta decidir |
| --- | --- |
| Publicidade | Tabela real de preços das 9 vagas, regras de leilão e venda do banner das telas de acesso |
| Classificados | Moderação, denúncia, itens proibidos, limite por pessoa e expiração (§5.9) |
| Perto de mim | Provedor de mapa e rota; quem cadastra serviços que não vendem no marketplace |
| Parceria | Condições com a ACIC e relatórios para a associação |
| Jurídico | Textos de termos, privacidade e contrato do lojista; nome do encarregado (DPO) |
| Operadora | Razão social, CNPJ e endereço exibidos no rodapé |
| Selo Indicada | Confirmar 100 pedidos em um dia (um documento antigo falava em 200, §16) |
| Outras cidades | Destaque local da home, cores e associação de Maringá |
| Infraestrutura | Provedor da VPS, backup, monitoramento e CI/CD de deploy (§14) |

## 13. Front-end (Next.js)

Implementação e histórico de decisões, em ordem de data. As regras de negócio vigentes estão nas seções 1 a 12; em divergência com um trecho antigo daqui, valem elas.

### 13.1 Stack **[DECIDIDO 18/11/2026]**
- **Next.js 15 (App Router) + TypeScript**, Tailwind CSS 3 (tokens no `tailwind.config.ts`), fontes Outfit e Inter locais via `next/font/local` (`apps/web/src/fonts`), ícones `lucide-react`, estado da sacola e da sessão em Zustand.
- **Qualidade:** ESLint + Prettier; Vitest (regras) e Playwright (jornadas em 390 px e 1440 px) na etapa 6.
- **Back-end (fase 2):** Node com NestJS + PostgreSQL, seguindo as seções 10 e 11. O front não muda quando ele entrar, só `src/lib/api`.
- A migração terminou em 19/11/2026 e a pasta `prototipo/` foi removida. Para consultar a versão HTML/CSS/JS original: o protótipo original está no histórico do Git (commit cf1d609, branch feat/prototipo-front-end). Comentários "protótipo: vXxx" no código apontam para as funções de lá.

### 13.2 Estrutura de pastas
```
/                         raiz do repositório (monorepo)
├── CLAUDE.md             regras de negócio (este arquivo)
├── package.json          comandos da raiz (dev, build, test, test:e2e, verificar) que repassam para cada app
│                         [DECIDIDO 19/11/2026] estrutura apps/ mantida; sem workspaces (cada app com seu lock e Dockerfile)
├── docker-compose.yml    web + proxy hoje; api + db no profile "backend"
├── .env.example          variáveis de todos os serviços (o .env real nunca vai para o Git)
├── infra/caddy/          proxy reverso com HTTPS automático
└── apps/
    ├── web/              front-end Next.js
    │   ├── Dockerfile    imagem standalone, usuário sem privilégio
    │   ├── tailwind.config.ts   tokens (única fonte de cores)
    │   ├── e2e/         testes Playwright (jornadas + acessibilidade)
    │   ├── public/sw.js service worker do PWA
    │   └── src/
    │       ├── middleware.ts    host → cidade (reescreve para /[tenant]/...)
    │       ├── app/[tenant]/    layout raiz por cidade (marca e acento no SSR)
    │       │   ├── (comprador)/ rotas do comprador
    │       │   ├── painel/      painel do lojista (layout próprio, noindex)
    │       │   └── dev/tokens/  vitrine de tokens (só dev/demo)
    │       ├── components/      marca, ui (ícones), layout/comprador, vitrine, anuncios, providers
│       ├── stores/          estado do cliente (Zustand): sacola, sessão, CEP, cookies
│       ├── hooks/           hooks de cliente (ex.: sacola agrupada por loja)
    │       ├── lib/api/         ÚNICA porta de dados: mocks hoje, NestJS amanhã
    │       ├── lib/regras/      regras puras (frete, disponibilidade, anúncios, dinheiro)
    │       ├── lib/tenant/      resolução da cidade + getTenant()
    │       ├── mocks/           dados fictícios por cidade (convertidos do protótipo original)
│       ├── app/manifest.webmanifest, app/icons/  PWA por cidade (fora de [tenant])
    │       └── types/domain.ts  tipos espelhando as entidades da seção 10
    └── api/              (fase 2) back-end NestJS
```

### 13.3 Rotas
- **Comprador:** `/`, `/categorias`, `/c/[categoria]`, `/p/[produto]`, `/loja/[loja]`, `/lojas`, `/busca`, `/ofertas`, `/sacola`, `/checkout`, `/pedido/[id]`, `/pedido/[id]/chat/[sub]`, `/conta/[aba]` (`dados`, `pedidos`, `downloads`, `conversas`, `anuncios`, `enderecos`, `favoritos`, `privacidade`; `/conta` → `/conta/dados`), `/classificados`, `/perto`, `/termos`, `/privacidade`, `/vender`, `/offline`.
- **Acesso:** `/entrar`, `/cadastro`, `/lojista/entrar`, `/lojista/cadastro`.
- **Admin:** `/admin`, `/admin/lojas` (`?aba=cadastros|lojas|filiais`), `/admin/categorias`, `/admin/moderacao`, `/admin/pedidos` (`?f=todos|abertos|analise|concluidos`), `/admin/financeiro`, `/admin/acesso`, `/admin/acesso/editor` (`?tela=`), `/admin/regras`, `/admin/auditoria`.
- **Painel:** `/painel`, `/painel/pedidos`, `/painel/conversas`, `/painel/produtos`, `/painel/produtos/novo`, `/painel/produtos/[id]`, `/painel/estoque`, `/painel/anuncios` (`?vaga=`), `/painel/anuncios/arte/[id]`, `/painel/financeiro`, `/painel/vitrine`, `/painel/loja`, `/painel/equipe`, `/painel/cadastro`.
- **Só desenvolvimento e demo:** `/dev/tokens`.
- **Renderização por rota:** home, categorias e lojas em ISR (5 min); produto em ISR (60 s, pré-gerado por cidade); loja em ISR (5 min); categoria, busca e ofertas renderizadas no servidor a cada requisição, porque ordenação e filtros vêm da URL (`?ord=vendidos|menor|desconto&f=hoje|retirada|oficial`). Os filtros são links: funcionam sem JavaScript e podem ser compartilhados.
- **SEO:** título, descrição e canonical por página; dados estruturados `WebSite` (home), `Product` com `Offer` e disponibilidade (produto) e `Store` (loja). O JSON-LD escapa `<` porque os textos vêm do lojista (proteção contra XSS). A busca não é indexada (`noindex`).
- **Isolamento por cidade:** produto ou loja de outra cidade responde 404 (ex.: `/p/p1` em maringa.).

### 13.4 White label no front **[DECIDIDO]**
- O `middleware.ts` lê o host (`cianorte.` → Cianorte Tem, `maringa.` → Maringá Tem, ou domínio próprio cadastrado) e reescreve a URL para `/[tenant]/...`. O usuário não vê o segmento.
- `getTenant(slug)` é a única fonte de marca, acento, associação e CEPs. **Nenhum nome de cidade fixo no código** (só nos mocks, que são dados).
- O acento da cidade vira variável CSS (`--acento-rgb`) no `<html>`, e o token `acento` do Tailwind lê essa variável.
- Em desenvolvimento: `http://cianorte.localhost:3000` e `http://maringa.localhost:3000`. `localhost` puro usa `DEFAULT_TENANT`.

### 13.5 Tokens e regras de código
- **Nenhuma cor fora dos tokens.** A paleta padrão do Tailwind está desligada, e o ESLint acusa erro em qualquer hex fora de `src/mocks` e `tailwind.config.ts`. Cores que são **dado** (tom da categoria, cor da loja, fundo do criativo) chegam pela API e entram via `style`.
- Dinheiro em centavos (`Centavos`) do mock à tela; formatação só em `lib/regras/dinheiro.ts`.
- Alvos de toque de no mínimo 44 px (`min-h-toque`), contraste 4,5:1 e navegação por teclado.
- **Modo demo:** `NEXT_PUBLIC_DEMO_MODE=true` liga "Simular pagamento", "Simular aprovação" e `/dev/tokens`. Em produção fica `false`.
- **Primitivos do design system** (`.btn`, `.pill`, `.status`, `.card`, `.chip`, `.stitch`, `.input`, `.banner-info`, `.legal-box`) ficam em `globals.css` (`@layer components`, só com tokens), porque se repetem em dezenas de telas. O resto é utilitário do Tailwind direto no componente.
- **Pontos de quebra** iguais aos do protótipo: `sm` 640, `md` 760, `lg` 900 (vira desktop: cabeçalho completo, sem barra inferior), `xl` 1000, `2xl` 1100, `3xl` 1240.
- **Estado do comprador** (`src/stores/comprador.ts`, Zustand): sacola, favoritos, CEP, escolha de cookies e sessão de demonstração, salvos no aparelho. Cada cidade tem seu domínio, então o armazenamento não se mistura entre cidades. A sessão real será cookie `httpOnly` da API (seção 15).
- **Renderização:** layout e vitrines no servidor; só CEP, busca, sacola, favoritos, cookies, modais e carrosséis são componentes de cliente. A home é ISR (revalida a cada 5 min) por cidade e publica dados estruturados `WebSite` + `SearchAction`.

### 13.6 Ajustes de visual decididos na migração
- **[DECIDIDO 18/11/2026] A marca não muda de cor no hover.** No protótipo, o `a:hover` global deixava o nome da cidade marinho sobre fundo marinho e ele sumia. O componente `Marca` fixa as cores nos próprios elementos.
- **[DECIDIDO 18/11/2026; substituído pelo letreiro em 19/11/2026, §13.13] Barra de categorias sem corte:** o que não cabe na largura vai para o menu "Mais" no fim da barra (calculado pela largura real de cada item). Antes a última categoria aparecia cortada.
- **[DECIDIDO 18/11/2026] Cabeçalho:** saiu o link "Venda no <Cidade> Tem" (repetia o "Quero vender"). "Quero vender", na faixa de cima, virou uma etiqueta no formato do "Tem" da marca: fundo do acento da cidade, texto branco, bolinha e pesponto. "Entrar" virou botão branco com texto azul e ícone de pessoa, para ser achado de primeira.
- **Acessibilidade (etapa 6):** tabelas com rolagem lateral são regiões focáveis pelo teclado; o nome lido pelos leitores de tela nos links de marca, anúncios, cartões de produto e vagas do mapa coincide com o texto visível; cinza-claro sobre fundo bege foi trocado pelo cinza de texto secundário; links no meio de texto são sublinhados; `.btn-sm` tem 44 px no celular (36 px no desktop).
- **[PROPOSTA]** Botões de favoritar e "+" do cartão mantêm o círculo de 36 px do protótipo, mas a área clicável passou a ter 44 px (acessibilidade). As setas do carrossel passaram de 40 para 44 px.
- **[PROPOSTA]** Vaga K1 sem anunciante no período mostra o convite "Anuncie no topo de <categoria>" (como no protótipo). Com anunciante, vira faixa patrocinada.
- **[PROPOSTA]** Vaga L1 no celular aparece depois do 6º produto e some no desktop (≥ 1000 px), onde já está na coluna lateral. No protótipo ela aparecia nos dois lugares no desktop; segui a regra da seção 9.1.

### 13.6.1 Comprador: conta, checkout e pedido (etapa 4)
- **Proteção de telas:** conta e pedido exigem login (`ExigeLogin`). Quem chega sem login vai para "Entrar". O checkout mostra o resumo ao visitante e exige identificação no próprio formulário antes de avançar ao pagamento (§13.26). Na versão real a proteção é a sessão validada no servidor.
- **[DECIDIDO 19/11/2026] Volta para a tela de origem:** depois de entrar ou criar conta, a pessoa volta para a tela de onde saiu (`?next=`); sem origem, vai para o início. `destinoSeguro` (`lib/regras/redirecionamento.ts`) só aceita caminhos deste site: recusa `//`, `https://`, ``, caracteres de controle e o próprio login (evita redirecionamento aberto). `?next=checkout` continua aceito.
- **Formulários de login e cadastro usam `method="post"`**: se o JavaScript não carregar, senha e CPF nunca vão para a URL. A busca do cabeçalho funciona sem JavaScript (`action="/busca"`).
- **[PROPOSTA] Validações do cadastro no front** (o back-end repete): nome e sobrenome, CPF com dígito verificador, celular com DDD, e-mail, senha com 8+ caracteres e letras e números (o protótipo só checava o tamanho, mas o texto de ajuda já pedia letras e números). Termos e idade obrigatórios; marketing opcional; nenhum pré-marcado. Versão dos termos enviada no cadastro: `VERSAO_TERMOS` em `lib/regras/cadastro.ts`.
- **[PROPOSTA] Checkout:** para avançar da etapa Entrega é obrigatório CEP, rua, número e bairro quando alguma loja for por entrega (o protótipo não validava). Se o CEP sair da área atendida, entrega e retirada ficam indisponíveis e o avanço é bloqueado (revalidação do CDC/PRD-03).
- **Pedido:** número e subpedidos (`10501-A`, `10501-B`) como no protótipo; `POST /v1/pedidos` recebe uma `Idempotency-Key` por tentativa (clique duplo não cria dois pedidos). Datas exibidas em `America/Sao_Paulo`.
- **Cartão:** os campos na tela são só ilustrativos e não são guardados; na versão real virão do SDK do provedor (tokenização).
- **Modo demo:** "Simular pagamento" (Pix) e "Simular aprovação" (cartão) só aparecem com `NEXT_PUBLIC_DEMO_MODE=true`. Sem a variável, a tela diz que a confirmação chega sozinha (webhook).

### 13.6.2 Painel do lojista e anúncios (etapa 5)
- **Layout próprio** em `/painel` (menu lateral, loja ativa com status, interruptor "Loja visível", `noindex`). O interruptor só liga com cadastro `aprovada` (§7.2).
- **Estado da demo** em `src/stores/painel.ts` (Zustand, salvo no aparelho). Cada ação corresponde a um endpoint da seção 11; com o back-end, o store vira chamadas à API e a permissão de cada ação é conferida no servidor.
- **Pedidos:** botão de avanço usa `proximoStatus` (`lib/regras/pedidos.ts`): pedido sem pagamento confirmado não avança; cada loja avança só a sua parte. **[PROPOSTA]** Os filtros Todos / A separar / Concluídos passaram a funcionar (no protótipo eram só visuais).
- **Estoque:** "Comprador vê" usa `disponibilidadePublica` (saldo − reserva de segurança; ≤ mínimo = Últimas unidades). Mudar a reserva recalcula na hora.
- **Financeiro:** comissão 10% e taxa 2% **ilustrativas** (PO-03), calculadas em centavos por pedido. Por isso "Disponível para saque" pode diferir em 1 centavo do protótipo, que arredondava só no total.
- **Anúncios:** valor de tabela, lance mínimo (lance atual + R$ 2) e limites de tempo vêm de `lib/regras/anuncios.ts`. O convite da vaga K1 na categoria abre `/painel/anuncios?vaga=K1` (antes `?slot=`).
- **Simular aprovação** do cadastro só no modo demo.
- Cidade sem loja de demonstração (ex.: Maringá) mostra "Nenhuma loja vinculada".
- Tabelas não quebram linha nas células; no celular rolam na horizontal dentro do cartão. **[PROPOSTA 19/11/2026]** Exceção: o nome do produto (texto livre do lojista) quebra em até 2 linhas.

### 13.6.3 PWA e testes (etapa 6)
- **Manifest por cidade:** `/manifest.webmanifest` é gerado pelo host (nome, descrição, atalhos Ofertas/Sacola/Meus pedidos). Instalar em cianorte.* cria "Cianorte Tem"; em maringa.*, "Maringá Tem".
- **Ícones por cidade:** `/icons/icon.svg`, `192.png`, `512.png`, `maskable-512.png` e `apple-180.png` são gerados com o monograma da marca (CT, MT…) e a etiqueta "Tem" na cor do acento da cidade (mesmo desenho do protótipo).
- **Service worker** (`public/sw.js`, só em produção e HTTPS/localhost): estáticos do Next e ícones em cache; páginas públicas em **rede primeiro** com cópia para abrir offline (preço e estoque nunca saem do cache se houver rede); **conta, checkout, pedido, painel, sacola, entrar e cadastro nunca vão para o cache**; sem rede e sem cópia, mostra `/offline`.
- **Barra inferior** no celular (flutuante na etapa 2; fixa no rodapé desde 16/12/2026, §5.1) e barra de compra fixa na página de produto (etapa 3).
- **Vitest** (`npm test`): regras de frete, frete grátis, cobertura e retirada; disponibilidade pública; valor de anúncio, limites de tempo e lance mínimo; dinheiro; validações do cadastro; estados do subpedido; resolução da cidade pelo domínio.
- **Playwright** (`npm run test:e2e`), em 390 px e 1440 px, contra o build de produção em modo demo: compra completa em duas lojas com cadastro (LGPD) e Pix; bloqueio fora da área; comprador nunca vê saldo; todo anúncio com "Patrocinado"; isolamento entre cidades; painel (avanço de pedido, loja visível, reserva de estoque, lances e teto de 4 semanas).
- **Acessibilidade automática** (axe, WCAG 2.1 AA) nas principais páginas: falha em violação grave ou crítica (contraste, rótulos, nomes de botões). No celular, checa alvos de toque de 44 px na página de produto. Não substitui o teste manual com leitor de tela.

### 13.7 Plano de migração (etapas, com aprovação ao fim de cada uma)
1. Estrutura do projeto Next, tokens, white label, infra Docker. **[FEITO]**
2. Layout do comprador (cabeçalho, categorias, rodapé, barra inferior, cookies, sacola lateral, modal de localização) e home. **[FEITO]**
3. Categoria, produto, loja, lojas, busca e ofertas. **[FEITO]**
4. Sacola, checkout, pedido, entrar, cadastro, conta, termos, privacidade e vender. **[FEITO]**
5. Painel do lojista e central de anúncios. **[FEITO]**
6. PWA (manifest por cidade, ícones, service worker) e testes (Vitest + Playwright). **[FEITO]**
7. Catálogo: mega menu com subcategorias, filtros laterais, galeria com fotos e vídeo, kits aberto e fechado. **[FEITO]**
8. Pós-compra: chat por subpedido e área de downloads de produtos digitais. **[FEITO]**
9. Lojista: editor de produto completo e logística da loja. **[FEITO]**
10. Administração da plataforma (`/admin`). **[FEITO]**

### 13.8 Catálogo ampliado (etapa 7)
- **Subcategorias:** cada categoria tem subcategorias (`Categoria.subcategorias`, `Produto.subcategoriaId`). No desktop, o botão "Categorias" abre um **mega menu**: categorias à esquerda, subcategorias da categoria em foco à direita, mais atalhos para Ofertas e Lojas. Na página da categoria, chips "Todas · Camisaria · …" filtram por `?sub=`.
- **Filtros laterais** (categoria, busca e ofertas): botão "Filtros" abre um painel (direita no desktop, de baixo no celular) com faixa de preço, marca, loja e característica, com a contagem de cada opção. Tudo vai para a URL (`marca=`, `loja=`, `car=`, `min=`, `max=` em reais) e o servidor filtra; os filtros aplicados aparecem como chips removíveis. Trocar a ordenação mantém os filtros. **[PROPOSTA]** O filtro "cidade" do protótipo anterior não entrou: cada cidade é um domínio e nenhuma consulta cruza cidades (§2).
- **Galeria do produto:** até 20 mídias (`MAX_MIDIAS`) na ordem do lojista; fotos 4:5 (moda) ou 1:1 e vídeo em quadro 9:16; desliza no celular, setas e teclado no desktop, miniaturas e contador "3/6".
- **[DECIDIDO 19/11/2026] Fotos da demonstração:** cada produto fictício tem de 1 a 3 fotos ilustrativas reais.
    - Origem: fotografias do Unsplash e imagens geradas para produtos e embalagens fictícias. As imagens geradas ficam no projeto e não são baixadas pelo script do Unsplash.
    - Ficam no próprio projeto, em `public/produtos/<produto>-<n>.webp` (WebP, 800 px, 4:5 na moda e 1:1 nas demais), e são servidas pelo `next/image`; nada é carregado de site externo (CSP inalterada).
    - A lista de fotos por produto está em `src/mocks/fotos-mock.json`. O script `node scripts/baixar-fotos-mock.mjs` baixa as que faltarem.
    - `ArteProduto` mostra a foto quando há `Midia.url`; sem foto (produto novo no painel, fila de moderação da demo), continua o desenho da categoria.
    - O cartão usa a 1ª foto como capa, mesmo quando a 1ª mídia é vídeo. O vídeo da demo continua simulado, sobre a 1ª foto.
    - Para trocar uma foto: editar o JSON, apagar o arquivo e rodar o script.
- **[DECIDIDO 19/11/2026] Fotos nos anúncios da demo (H1, M1, M2, L1):** cada criativo tem `imagem` (`CriativoAnuncio.imagem`), a foto da arte do anunciante, também do Unsplash. Ficam em `public/anuncios/<vaga>-<tema>.webp`, no tamanho da vaga, e o mesmo JSON e script cuidam delas.
    - `FotoCriativo` põe a foto atrás do texto com um véu na cor de fundo do anunciante. No desktop o texto fica à esquerda e a foto aparece à direita (no L1, a foto em cima e o texto embaixo); no celular o véu cobre tudo para manter a leitura.
    - A foto é decorativa (`alt` vazio): o nome lido do link continua sendo o texto do anúncio, sempre com "Patrocinado" + anunciante.
    - Criativo sem `imagem` continua só com cor e texto, como antes. K1 segue mostrando o convite "Anuncie no topo de…" quando não há anunciante.
    - **[PENDENTE]** Na versão real, o anunciante envia a arte pela central de anúncios, ela passa pela moderação, e o contraste do texto sobre a foto precisa de checagem na moderação.
- **Vídeo como capa do cartão:** quando a 1ª mídia é vídeo, o cartão mostra o selo "Vídeo". Na versão real, vídeo mudo em loop, sem som automático, respeitando "reduzir movimento".
- **Kits (PRD-05):** pelo menos 2 produtos distintos da mesma loja; o kit não tem estoque próprio.
    - **Fechado:** composição fixa e preço próprio; a página mostra "O que vem no kit"; disponibilidade = a pior entre os componentes.
    - **Aberto ("monte o seu")** **[PROPOSTA]:** o comprador escolhe entre as opções (mínimo e máximo definidos pela loja); preço = soma dos escolhidos − desconto do kit (ex.: 10%), arredondado no fim. O cartão mostra "a partir de" (os itens mais baratos disponíveis). Escolhas diferentes viram linhas diferentes na sacola, que lista "Inclui: …".
    - **Estoque:** a demanda de kits e de itens avulsos é somada por produto (`demandaPorProduto`), base para a reserva no servidor.
- **Indisponível no cartão:** só o desenho fica apagado; o selo "Indisponível" mantém contraste.

### 13.9 Pós-compra (etapa 8)
- **Produtos digitais (PRD-15):** categoria "Livros e digitais" (e-books e moldes). `Produto.digital` traz formato (PDF, EPUB, ZIP) e tamanho.
    - **[PROPOSTA]** Sem frete e sem endereço: a loja só com itens digitais aparece no checkout como "Entrega digital · sem frete", e o bloco de endereço some quando a sacola é só digital.
    - **[PROPOSTA]** O CEP fora da área não bloqueia produto digital (não há entrega física).
    - O subpedido digital segue o fluxo realizado → pagamento confirmado → entregue (§5.6): ao confirmar o pagamento, o arquivo é liberado.
    - **[PROPOSTA]** Acesso: até 5 downloads em 30 dias, contados do pagamento (`acessoDownload` em `lib/regras/posVenda.ts`). Depois disso, o comprador fala com a loja.
    - A área fica em Conta › Downloads. Na versão real, "Baixar" pede ao servidor um link temporário e privado; o arquivo nunca fica em pasta pública. Na demonstração, baixa um `.txt` de exemplo.
- **Chat por subpedido (PRD-13):** uma conversa por subpedido, entre o comprador e aquela loja.
    - **[PROPOSTA]** Abre quando o pagamento é confirmado e continua aberto depois da entrega; antes disso, o pedido mostra "Conversa com a loja abre após o pagamento". Fechada em pedido cancelado.
    - Texto até 1000 caracteres e imagem JPG, PNG ou WebP de até 5 MB (§16). Aviso fixo: não compartilhar dados de cartão nem senhas.
    - Comprador: botão "Conversar com a loja" em cada subpedido (`/pedido/[id]/chat/[sub]`) e Conta › Conversas, com contagem de não lidas.
    - Lojista: Painel › Conversas, só as conversas da própria loja, com contagem de não lidas.
    - **Demonstração:** as conversas ficam salvas no aparelho e são vistas pelos dois lados no mesmo navegador. No modo demo, a loja responde sozinha depois de 1,5 s. A prévia da imagem não é guardada, só o nome e o tamanho.
    - **Back-end:** acesso só para quem participa do subpedido (tenant + dono), imagens em armazenamento privado com checagem do tipo real, mensagens em tempo real e trilha de auditoria. Equipe do lojista precisa da permissão "Pedidos" **[PENDENTE: matriz PO-07]**.
- **Testes da etapa 8:** Vitest (`posVenda.test.ts`) e Playwright (`e2e/posvenda.spec.ts`): compra de e-book sem endereço, download bloqueado antes do pagamento e contado depois, digital fora da área, chat com recusa de imagem grande e resposta da demo, e resposta do lojista no painel.

### 13.10 Editor de produto e logística da loja (etapa 9)
- **Editor de produto** em `/painel/produtos/novo` e `/painel/produtos/[id]` (o servidor confere se o produto é da loja). Seções: Informações, Tipo de produto, Fotos e vídeo, Preço e estoque. Regras em `lib/regras/produto.ts`.
    - **Informações:** nome (3 a 120 caracteres), categoria, subcategoria, marca, descrição (até 2000) e até 10 características (usadas nos filtros laterais).
    - **Tipos:** simples; com variações (nome da variação e ao menos 2 opções distintas, cada uma com **SKU e estoque próprios**); kit fechado ou "monte o seu" (≥ 2 produtos distintos da própria loja, sem estoque próprio, §13.8); digital (PDF, EPUB ou ZIP).
    - **SKU único por loja** (§8), também entre as opções de variação. GTIN/EAN opcional com dígito verificador.
    - **Aviso de preço comparado** (§16) só aparece com GTIN válido, porque a equivalência é pelo código, nunca pelo título. A faixa da demonstração é fixa.
    - **Galeria:** até 20 mídias, ordem por botões (antes/depois), a 1ª é a capa, texto alternativo obrigatório em cada mídia e ao menos uma foto além do vídeo.
    - **[PROPOSTA]** Limites de arquivo: foto JPG/PNG/WebP até 10 MB; vídeo MP4/WebM até 50 MB; arquivo digital até 200 MB.
    - **Prévia** do que o comprador vê ("Disponível" / "Últimas unidades", com a reserva de segurança), sem mostrar o número.
- **Moderação (§7.3):** ao salvar, a tela diz o que "vale na hora" e o que "vai para a moderação".
    - Preço, preço "de", estoque e estoque mínimo (inclusive o saldo de cada opção) valem na hora.
    - Nome, descrição, categoria, marca, características, mídias e **[PROPOSTA]** opções de variação, composição do kit e arquivo digital vão para análise. Até a aprovação, a vitrine mostra a versão publicada.
    - Aprovar o conteúdo **não restaura** preço nem estoque antigos (`aplicarAprovacao`).
    - Voltar o conteúdo ao publicado cancela a análise. Produto novo só aparece depois de aprovado. "Simular aprovação" só no modo demo.
    - Lista de produtos: Publicado, Alteração em análise ou Novo · em análise.
- **Logística (Painel › Minha loja, §7.4 e §16):** entrega e/ou retirada (ao menos uma), tarifa por km, frete grátis a partir de (custeado pela loja) e horário de corte. Regras em `lib/regras/logistica.ts`.
    - **[PROPOSTA]** Distância máxima de entrega entre 1 e 50 km (padrão 10 km) e tarifa até R$ 20/km.
    - **Trajeto de teste:** o lojista digita um CEP e vê distância, frete (com o mínimo de R$ 6) e se sai hoje ou amanhã pelo corte (hora de São Paulo). Também mostra se o CEP está fora da cidade, fora do raio ou sem entrega.
    - Na demonstração a distância é calculada a partir do CEP (estável, de 1 a 15 km). Na versão real é a rota pelas ruas.
    - O prazo só considera o corte; calendário e fórmula de prazo seguem em **[PENDENTE: PO-05]**.
    - **[PROPOSTA]** A vitrine do comprador ainda usa os dados fixos da loja; a distância máxima e o novo corte passam a valer para o comprador quando o back-end existir.
- **Unidades (PRD-02):** "Adicionar filial" pede nome, endereço, bairro, CEP e horário. A unidade entra **em análise** e só vende depois de aprovada ("Simular aprovação" no modo demo).
- **Correção:** no carregamento direto de uma página, o `usePathname` devolvia o caminho com a cidade (`/cianorte/painel/...`) e o menu do painel marcava "Visão geral". O hook `useCaminho` remove o segmento da cidade e é usado no menu do painel, na barra de categorias, na barra inferior e no modal de localização.
- **Testes:** Vitest (`produto.test.ts`, `logistica.test.ts`) e Playwright (`e2e/editor.spec.ts`). A checagem de acessibilidade (axe) passou a incluir o editor, Minha loja e Conversas.

### 13.11 Administração da plataforma (etapa 10)
- **Rotas `/admin/*`** com layout próprio (menu lateral com contagem de pendências), `noindex`. O service worker não guarda essas rotas em cache (versão do cache `ct-v2`).
    - Na demonstração a área é aberta, como o painel. Na versão real, só a sessão com papel **admin** entra, e cada rota `/v1/admin/*` confere o papel e o tenant no servidor.
    - Cada cidade tem a sua administração e nenhuma consulta cruza cidades (§2).
- **Toda decisão que nega, bloqueia, revoga ou muda regra exige motivo** e vai para a **Auditoria** (quem, quando, ação, alvo e motivo). **[PROPOSTA]** O motivo tem no mínimo 10 caracteres. Os registros não são editáveis.
- **Visão geral:** vendas pagas, comissão, lojas ativas, pedidos pagos e a lista de pendências.
- **Lojas e filiais:**
    - **Cadastros:** documentos de cada pedido de adesão. Sem cartão CNPJ e aceite do contrato, o botão "Aprovar" fica bloqueado. Reprovar exige motivo, e o lojista vê o texto.
    - **Lojas:** suspender (a vitrine some e os pedidos em andamento continuam) e reativar, ambos com motivo.
    - **Selo Loja oficial:** conceder só com registro de marca + cartão CNPJ + contrato social. Revogar exige motivo, e a vitrine personalizada volta ao padrão.
    - **Selo Indicada:** é automático; o admin só acompanha a situação (conquista com 100 pedidos em um dia, mantém com média de 100 por dia em 6 meses, perde na revisão).
    - **Filiais:** aprovar ou reprovar cada unidade.
- **Moderação:** produtos novos e alterações editoriais, com o que mudou, nome atual × proposto, descrição e prévia das mídias na ordem do lojista.
    - Aprovar publica sem mexer no preço e no estoque atuais (§7.3).
    - Reprovar mantém a versão publicada. O lojista vê "Reprovado pela moderação" com o motivo, no editor e na lista de produtos.
- **Pedidos:** todos os subpedidos da cidade, com situação do pagamento e da operação. "Colocar em análise" (com motivo) **bloqueia o avanço no painel da loja** (§5.6) até "Liberar" (com motivo). Pós-venda segue em **[PENDENTE: PO-04]**.
- **Financeiro:** repasse por loja: produtos, frete, comissão, taxa e líquido (`repasse` em `lib/regras/admin.ts`). A comissão incide só sobre produtos; a taxa do provedor incide uma vez sobre o valor cobrado.
- **Regras da cidade:**
    - A comissão (ilustrativa, PO-03) pode ser alterada com motivo, até **[PROPOSTA]** 30%. O financeiro do lojista passa a usar esse percentual.
    - Faixas de CEP, frete mínimo e taxa aparecem só para leitura.
    - Cupons e frete grátis da plataforma (PO-08), notificações por e-mail e WhatsApp (PO-09), vitrines globais da home e logística por transportadora aparecem como "Pendente".
- **Demonstração:** o admin e o painel conversam pelo aparelho, no mesmo navegador. O que o lojista da demo envia (cadastro, produto, filial) aparece para o admin, e as decisões voltam para o painel.
    - Decisões sobre as outras lojas e a troca de selo valem só nas telas do admin; a vitrine do comprador continua com os dados fixos até existir o back-end.
- **Testes:** Vitest (`admin.test.ts`) e Playwright (`e2e/admin.spec.ts`). A checagem de acessibilidade (axe) passou a incluir as 7 telas do admin.

### 13.12 Acesso, anúncios comprados e ajustes após a revisão do Codex (19/11/2026)
- **[DECIDIDO] Login em página própria**, como nos grandes marketplaces.
    - Rotas `/entrar`, `/cadastro` e `/lojista/entrar`, no grupo `(acesso)`: sem cabeçalho, categorias, rodapé nem barra inferior. O banner de cookies e os avisos continuam.
    - **[DECIDIDO 19/11/2026] Fundo:** imagem enviada pelo PO: o Cianorte Tem aberto no computador e no celular, numa mesa com caixas de pedido.
        - Arquivo: `public/acesso/vitrine-cianorte-tem.webp` (1536×1024), servido sem recompressão para ficar nítido.
        - Vem de `tenant.fundoAcesso`; cidade sem imagem fica com o fundo marinho da marca.
        - A ilustração original do Portal (`public/acesso/cianorte.svg`, sem a Catedral) fica guardada no projeto, sem uso.
    - **[DECIDIDO 19/11/2026] Layout (referência do PO):** foto em tela cheia sob véu marinho uniforme.
        - **Desktop:** à esquerda, marca, frase com o final em azul-claro ("Tudo o que <Cidade> tem, a um toque de você."), texto de apoio, 4 vantagens em cartões translúcidos (2 × 2) e selos (Pix, Cartão de crédito, LGPD, Parceria <associação>). À direita, o cartão com "Voltar para a loja", o formulário e "Ambiente seguro · Termos · Privacidade".
        - Cada tela (entrar, criar conta, lojista entrar e cadastro) tem frase e vantagens próprias.
        - **Celular:** a foto é uma faixa no topo com a marca, e o cartão vem logo abaixo; frase e vantagens não aparecem.
    - O cartão é branco sólido (o translúcido baixava o contraste das dicas dos campos, apontado pela checagem de acessibilidade).
- **[DECIDIDO] Painel exige login do lojista.**
    - Sem sessão, vai para `/lojista/entrar?next=<tela>` e volta para a tela pedida. "Sair do painel" fica no menu.
    - Na demonstração a sessão fica no aparelho (`stores/sessaoLojista.ts`) e qualquer e-mail válido entra na loja de exemplo. Na versão real, o middleware exige cookie httpOnly.
    - Testes do painel usam `entrarComoLojista` (`e2e/ajuda.ts`).
- **[DECIDIDO] Arte do anúncio só depois da compra**, vinculada à loja.
    - Fluxo da campanha (§9.3):
        - lance vencendo → aguardando arte (lance vencido) ou lance superado;
        - compra direta → aguardando arte;
        - aguardando arte → arte em análise → no ar ou arte reprovada;
        - com a arte reprovada, o lojista pode reenviar; sem reenvio antes do início do período, o valor é reembolsado.
    - "Enviar arte" aparece em Minhas campanhas e abre `/painel/anuncios/arte/[id]`. Antes da compra, a tela explica que não há espaço garantido.
    - **[PROPOSTA]** H1 só por lance; as demais vagas por compra direta pelo valor de tabela (`VagaAnuncio.modoCompra`). Vaga ocupada permite reservar o próximo período. Aguarda confirmação comercial.
    - **Editor da arte:**
        - dois tipos: "Foto + texto", em que o site monta título, apoio e botão, ou "Arte pronta", em que a imagem já traz o texto e o título vira texto alternativo;
        - imagem JPG, PNG ou WebP até 500 KB;
        - nitidez calculada pela ampliação necessária; **[PROPOSTA]** acima de 1,3× o envio é bloqueado;
        - zoom de 100% a 300%, posição horizontal e vertical por controles ou arrastando a foto na simulação;
        - efeito: véu neutro (padrão), degradê na cor da marca (com seletor de cor) ou sem efeito (só arte pronta);
        - destino do clique: a loja ou a categoria dela;
        - área segura de 40 px opcional;
        - prévia no computador com o MESMO componente da vitrine e recorte no formato do celular. Regras em `lib/regras/arteAnuncio.ts`.
    - **Moderação:** em Admin › Moderação, a seção "Artes de anúncio" mostra a prévia fiel; aprovar põe no ar e reprovar exige motivo (o lojista vê o motivo). Tudo vai para a auditoria e conta nas pendências.
- **Selo do anúncio unificado:** "Patrocinado" + logo (ou sigla na cor da loja) + nome da loja num só selo, em todas as vagas. Antes apareciam o selo e a marca com o nome repetido. Não é editável pelo lojista.
- **Desempenho:** as logos das lojas saíram do estado do painel para `stores/logos.ts` (`ct-logos-v1`). A vitrine não lê mais pedidos, campanhas e artes do painel a cada página. As logos salvas antes são trazidas uma vez. As logos do projeto passam pelo `next/image`; só as enviadas na demo (data URL) dispensam a otimização.
- **Testes:** Vitest (`arteAnuncio.test.ts`, `redirecionamento.test.ts`) e Playwright (`e2e/acesso.spec.ts`, `e2e/arte-anuncio.spec.ts`).
- **Build em pasta separada:** `NEXT_DIST_DIR=.next-testes npm run test:e2e` (ou `next build`) gera o build fora do `.next`. Assim um `next dev` aberto não corrompe o build (erro "no direct app page entry found for /_not-found"). As pastas `.next-*` ficam fora do Git e do Docker.

### 13.13 Preparação para a apresentação (19/11/2026)
- **[DECIDIDO] Apresentar com `npm run demo`** (na raiz): gera a versão de produção e abre em modo demonstração em http://cianorte.localhost:3000 (`npm run demo -- 3100` para outra porta; build em `.next-demo-<porta>`).
    - O `npm run dev` compila cada página na primeira visita e fica lento no Windows; ele serve só para desenvolver.
    - Medido: páginas entre 0,01 s e 0,14 s.
    - Varredura de 102 rotas e 164 imagens/ícones sem nenhum erro 500.
    - `/favicon.ico` (ícone da cidade) e `/robots.txt` foram incluídos; antes davam 404 no console.
- **[DECIDIDO] Cadastro do vendedor de verdade (na demo, salvo no aparelho):**
    - "Quero vender" leva a `/lojista/cadastro`: o lojista cria o acesso (loja, CNPJ com máscara e dígito, responsável, e-mail, celular, senha, termos) e segue direto para o painel.
    - `/painel/cadastro` virou um assistente em 6 etapas: empresa, responsável, unidade, recebimento, documentos e revisão.
    - Tem barra de progresso, validação por etapa e salvamento automático a cada alteração, retomando de onde parou.
    - Conexão simulada com o provedor de pagamento e anexos reais de documentos (PDF, JPG ou PNG até 5 MB; cartão CNPJ obrigatório).
    - Envio para análise; na demo, "Simular aprovação". Regras em `lib/regras/cadastroLoja.ts`.
    - Loja nova começa como rascunho e oculta, com o nome fantasia no menu e sem a logo da loja de exemplo.
- **[DECIDIDO] Atalhos de categoria da home em carrossel:** uma fileira só, com setas no computador quando não cabem.
- **[DECIDIDO] Letreiro de ofertas na barra do topo:** o botão "Categorias" (mega menu) continua. Os links de categoria e o "Mais", que repetiam os atalhos da home, deram lugar a um letreiro.
    - O letreiro intercala frases patrocinadas das lojas (com "Patrocinado" e a marca) e avisos da cidade.
    - Para com o mouse ou o foco, tem botão de pausa, e para quem pediu menos movimento no sistema a lista fica parada.
- **[PROPOSTA] Vaga T1 (letreiro):** só texto (até 80 caracteres) e destino do clique, compra direta, R$ 150 por dia, até 8 lojas revezando, em todas as páginas.
    - Aparece no mapa da central de anúncios. A "arte" é a frase, num editor próprio com prévia, e passa pela mesma moderação no admin.
    - Valor a confirmar com a tabela comercial.
- **Testes:** Vitest (`cadastroLoja.test.ts`) e Playwright (`e2e/vendedor.spec.ts`). Testes que procuravam textos que agora também aparecem no letreiro foram restritos ao conteúdo da página (`main`).

### 13.14 Responsividade sem rolagem desnecessária (19/11/2026)
- **Regra:** nenhuma página pode rolar na horizontal, de 320 px a 1920 px. Só tabelas e blocos largos rolam dentro do próprio cartão.
- **[PROPOSTA] Menu do painel e do admin no celular e tablet (< 1000 px):** vira uma barra compacta com a marca e um botão com o nome da tela atual, que abre o menu. Antes, o menu inteiro (cerca de 900 px) vinha antes do conteúdo em toda tela. O menu fecha ao trocar de tela.
- **Desktop:** o menu lateral fica fixo e nunca passa da altura da tela (rola dentro dele, se precisar). Os itens têm 40 px e os botões 36 px no desktop; no celular continuam com 44 px.
- Controles segmentados (filtros Todos/Em andamento…, unidades de tempo) quebram linha em vez de vazar.
- Células de tabela com 12 px de margem lateral (16 px a partir de 1100 px). Exemplos de código quebram linha.
- A janela de conversa ocupa a altura que sobra na tela (entre 360 e 640 px).
- Telas de acesso no celular: "Voltar para a loja" fica na faixa da foto, ao lado da marca, e o cartão sobe.
- **Como medir:** varredura de todas as rotas em 320, 360, 390, 768, 900, 1024, 1280, 1440 e 1920 px, procurando rolagem horizontal e rolagens internas que sobram poucos pixels.

### 13.15 Continuidade: ajustes desenvolvidos pelo Codex (22–23/11/2026)

**Autoria e finalidade:** os ajustes descritos nesta seção foram desenvolvidos pelo **Codex**, a pedido do responsável pelo produto, e este registro foi consolidado pelo Codex em 23/11/2026 para passagem de contexto ao Claude e a outros desenvolvedores. Isso não atribui ao Codex o desenvolvimento das seções históricas anteriores. As regras e decisões anteriores continuam válidas; esta seção descreve o estado e os limites da demonstração no momento do registro.

**Situação técnica geral**

- O repositório contém `apps/web` (Next.js 15, React 19, TypeScript, Tailwind CSS e Zustand). Não há `apps/api` implementado nem banco integrado. Os dados iniciais vêm de `src/mocks`, e várias alterações são persistidas no `localStorage` do navegador. O cliente HTTP em `src/lib/api/http.ts` é uma preparação, não uma API de produção já conectada.
- O projeto é uma demonstração: não confundir botões, dados persistidos localmente, valores fictícios ou exemplos de API com uma operação de marketplace pronta para produção. Outro navegador ou dispositivo não recebe automaticamente as alterações. A vitrine do comprador ainda usa dados mockados em partes que o painel altera localmente.
- A infraestrutura prevista permanece NestJS e PostgreSQL; autorização, persistência, transações, pagamentos, auditoria confiável, uploads, estoque, avaliação e isolamento por tenant precisam ser implementados ou validados no servidor.

**Categorias e subcategorias**

- A administração tem a rota `/admin/categorias`, implementada em `src/components/admin/CategoriasAdmin.tsx`, acessível pelo menu administrativo. O formulário permite criar e editar nome, descrição, ícone e proporção de imagem; há criação e edição de subcategorias dentro da categoria mãe. A exclusão pede confirmação.
- Nomes precisam ter pelo menos dois caracteres e são verificados contra duplicidade sem diferenciar maiúsculas ou acentos, dentro do escopo aplicável. IDs são gerados a partir dos nomes, com sufixo quando necessário; ao editar um nome o ID existente não muda, preservando URLs e vínculos.
- A demonstração impede excluir categorias vinculadas a produtos ou lojas, e subcategorias vinculadas a produtos, inclusive edições publicadas ou em análise disponíveis no estado local. O fluxo solicita reclassificar os itens; isso é uma verificação da demo, não integridade referencial no banco.
- `src/stores/categorias.ts` guarda listas por cidade em `ct-categorias-v1` no navegador. A lista editada alimenta o menu e a página de categorias, a vitrine e o editor de produtos no mesmo navegador. O cookie `ct-categorias-personalizadas` permite que uma URL de categoria nova chegue à renderização cliente; ele não contém o cadastro. Exclusão, publicação e validação devem passar para API/banco na versão real.
- Na tela administrativa, cada categoria mãe mantém cartão branco e menu de três pontos verticais no canto, com apenas Editar e Excluir. Subcategorias aparecem em cartões azul-marinho com texto e três pontos brancos, com as mesmas ações. O menu fecha ao clicar fora ou pressionar Escape; adicionar subcategoria continua disponível.
- Na vitrine, o bloco do título de todas as categorias usa o azul `marinho-2` do cabeçalho, título e descrição brancos e ícone sobre fundo branco. Mantém a largura original e o pesponto; o padrão está no componente compartilhado `PaginaCategoria.tsx` e vale também para categorias novas. O `tom` da categoria continua existindo como dado para outros usos.

**Publicidade, imagens e navegação**

- A home possui H1 em carrossel automático com até quatro anunciantes, navegação manual, pausa e respeito à preferência por movimento reduzido. Há carrosséis de produtos com navegação manual; os controles de filtros da categoria quebram linha para não ficarem cortados atrás da publicidade.
- Há layouts e mapas de publicidade separados para home e categorias. Na categoria, a vaga K1 fica abaixo do título e L1 fica na lateral, após a lista de lojas no desktop; no celular, L1 entra na grade. Os anúncios de demonstração de categoria usam lojas relacionadas à categoria, e o destaque adicional de móveis “Sala nova até o Natal” foi preservado. Uma categoria nova sem criativo disponível pode mostrar o convite para anunciar: a presença de uma imagem em uma categoria recém-criada não é automática.
- A compra de vagas, associação da loja à categoria, período, valores, disponibilidade e entrega de anúncios ainda exigem regras e persistência no backend. O pedido comercial mencionou que as vagas de categoria devem corresponder à atuação da loja e ao período contratado; não presumir que contratação simultânea de K1 e L1 esteja implementada. Os preços indicados em §9 são exemplos/propostas, não uma tabela comercial definitivamente aprovada.
- As marcas fictícias e imagens de anúncios/produtos da demonstração ficam em `public/marcas`, `public/anuncios` e `public/produtos`. O selo `MarcaAnunciante` mostra “Patrocinado”, logo ou sigla e nome, em fundo branco translúcido. As imagens dos criativos usam véu neutro por padrão; o degradê colorido continua configurável no editor. Algumas imagens do catálogo foram preparadas para representar produtos embalados ou objetos de loja; não substituir indiscriminadamente as fotos de moda.
- Em `/painel/cadastro`, `LogoCadastro.tsx` permite escolher, pré-visualizar, salvar e restaurar a logo da loja: JPG, PNG ou WebP, até 2 MB, reduzida no navegador para até 512 px e armazenada em `ct-logos-v1`, por cidade e loja. A logo aparece nas áreas conectadas da demonstração; o backend deve guardar e servir a imagem de forma persistente.

**Avaliações e métricas de loja**

- O comprador pode avaliar a loja em um subpedido pago e não cancelado, com nota inteira de 1 a 5 e comentário opcional de até 500 caracteres. Na demo é permitida uma avaliação por usuário e subpedido; o formulário e a regra estão em `AvaliacoesLoja.tsx` e `stores/comprador.ts`.
- Exibir separadamente média e quantidade de avaliações e quantidade de itens vendidos; vendas são contadas por unidade, não por valor financeiro. A demo combina os valores fictícios da loja com avaliações e itens de pedidos pagos locais não cancelados. Uma venda maior não comprova por si só que a loja é confiável.
- Avaliações, pedidos e contagens locais não são agregados entre aparelhos. O servidor precisa validar elegibilidade, impedir duplicidade, manter dados por tenant/loja e calcular as métricas reais.

**Estoque e integração**

- A tela `/painel/estoque` usa `GestaoEstoque.tsx` e possui modos Manual, Planilha e API aberta; o bloco de API aparece somente no modo API. A reserva de segurança continua configurável.
- No Manual, o botão Ajustar abre o formulário para alterar saldo e mínimo, incluindo saldo por opção em produtos com variações; é possível zerar quantidades e marcar a disponibilidade como pausada sem apagar o saldo. Ao retomar, o status depende do saldo, do mínimo e da reserva. O botão Adicionar produto leva ao cadastro já existente, e produtos novos físicos entram no estoque da demo.
- Em Planilha, o lojista seleciona um CSV com cabeçalhos `sku` e `quantidade`, separados por `;` ou `,`. Aceita BOM e campos entre aspas; a quantidade inteira não negativa substitui o saldo do SKU. Variações usam o SKU de cada opção. Há exportação de `estoque.csv` com SKU, quantidade e produto. SKU desconhecido, duplicado, ausente ou quantidade inválida impedem a aplicação do arquivo. Arquivo: `src/lib/regras/csvEstoque.ts`.
- As mudanças passam por `atualizarEstoque` em `stores/painel.ts` e são persistidas no navegador. A pausa manual é considerada na tabela de estoque e na lista de produtos do painel; isso ainda não garante bloqueio da compra nem atualização da vitrine em outros navegadores. Não há remoção definitiva de produto do catálogo nessa tela: zerar saldo ou pausar é diferente de excluir cadastro.
- A API aberta é apenas uma apresentação com exemplos de rotas e chave mascarada fictícia; não há integração externa, chave real, webhook funcional, histórico confiável nem controle transacional de reservas. A configuração de webhook é desabilitada na demonstração. As regras de estoque e segurança de §8 e §15 são requisitos futuros, não serviços já entregues.

**Carregamento, erros e ambiente de desenvolvimento**

- `src/components/ui/Carregando.tsx` exibe a marca da cidade no centro, pulsando suavemente sobre uma camada clara que desfoca a página. `role=status` e texto anunciam o carregamento; `prefers-reduced-motion` desativa a animação. É usado no fallback de rota (`loading.tsx` das seções busca, ofertas, categorias, lojas, painel e admin; ver §13.21), na hidratação do admin e do painel e na verificação da sessão do lojista. O `TenantProvider` no layout raiz fornece a marca também durante o fallback.
- `src/app/[tenant]/error.tsx` apresenta uma mensagem e o botão “Tentar novamente” para erros capturados pelo limite de erro da rota. Isso não cobre todos os erros possíveis, inclusive falhas que ocorram antes da montagem do React.
- A lentidão observada no Windows incluiu compilação na primeira visita pelo `next dev`, pouca memória livre e tentativas de rede para fontes. Houve também 404 de arquivos `/_next/static` quando duas instâncias de desenvolvimento disputaram a mesma pasta `.next`. Isso não prova que todos os problemas de desempenho ou recarga tenham a mesma causa.
- O Playwright usa `NEXT_DIST_DIR=.next-e2e`; `npm run demo -- <porta>` usa `.next-demo-<porta>`. Não iniciar dois builds/servidores que escrevam na mesma pasta, nem ocupar a mesma porta. `EADDRINUSE` na porta 3000 indica outro processo escutando; identificar o processo antes de encerrá-lo. A demo otimizada ainda requer um build bem-sucedido; desde a correção em §13.17, as fontes do projeto não precisam ser baixadas durante o build.
- Houve erro intermitente no navegador `Cannot read properties of undefined (reading 'length')`, apontando para `BarraCategorias`, após mudanças/recargas de desenvolvimento. Foram tentados `@refresh reset` e a separação da casca sem hooks do conteúdo interno. Em desenvolvimento, o layout também tenta desregistrar um service worker antigo de `/sw.js` e limpar caches `ct-v...` antes da montagem do React, recarregando uma vez se havia controle ativo; `RegistrarSW.tsx` complementa a limpeza. **A causa exata do erro relatado pelo usuário não foi confirmada**, e os testes em navegador isolado não comprovam que ele tenha desaparecido no perfil do usuário. Se reaparecer, coletar a pilha completa, versão do servidor, estado do service worker e requisições de arquivos estáticos antes de atribuir a causa ao Fast Refresh ou ao cache. Não limpar `localStorage` como solução genérica: há dados da demonstração ali.

**Validação registrada**

- `npm run verificar` passou na etapa de estoque/navegação: lint, checagem de tipos e 95 testes de regras. Em verificações posteriores, lint e typecheck também passaram conforme o escopo das alterações. Esses resultados são históricos, não substituem uma nova execução após outras mudanças.
- Playwright em celular e desktop cobriu criação/edição/exclusão de categorias e proteção de vínculos (`e2e/categorias-admin.spec.ts`), estoque manual por variação, pausa, criação de produto e importação/exportação CSV (`e2e/estoque.spec.ts`), navegação/reload e limpeza de service worker/cache simulado (`e2e/navegacao.spec.ts`). A recuperação com JavaScript antigo simulado foi testada, mas não é reprodução comprovada do erro específico do usuário.
- A tela de carregamento foi inspecionada visualmente em 390 e 1440 px, e foi verificado que a animação fica desativada com movimento reduzido. O cabeçalho azul das categorias foi conferido em desktop e celular. Após a inclusão da marca no carregamento, oito testes selecionados de categorias, estoque e navegação passaram nas duas resoluções.

### 13.16 Atributos e telas de acesso configuráveis (Codex, 23/11/2026)

- **Atributos:** o editor de produtos permite cadastrar pares de atributo e valor (por exemplo, `Material: Algodão`), além das características livres existentes. O nome e as opções da variação do produto também formam um atributo de filtro. São campos editoriais: alterações só entram na versão publicada após aprovação, seguindo a moderação de produto existente.
- Em cada categoria, as facetas são montadas a partir dos atributos e variações dos produtos publicados, agrupadas por nome; nomes e valores equivalentes não diferem por caixa ou acento, e cada produto é contado uma vez por opção. Dentro de um atributo, opções selecionadas funcionam como OU; entre atributos diferentes, como E. Os filtros são conservados na URL via parâmetros `at`, sem dividir valores que contêm vírgulas. Implementação: `lib/regras/atributos.ts`, `lib/filtros.ts` e `PainelFiltros.tsx`.
- Na demonstração, a categoria também combina o catálogo fictício com edições de produtos aprovadas e produtos novos aprovados no navegador, usando `lib/regras/vitrineLocal.ts` e `stores/painel.ts`. Produto novo ainda em análise não aparece nos filtros. A tela de detalhe local informa que a compra de um produto cadastrado no aparelho depende do servidor; não há integração de carrinho, checkout ou catálogo real para esses produtos. O comportamento não é compartilhado entre usuários e não substitui uma consulta/faceta do backend.
- **Telas de acesso:** Admin › Telas de acesso (`/admin/acesso`) configura separadamente entrada e cadastro de compradores e de lojistas. É possível editar títulos e textos da área de campanha e do formulário, tópicos e ícones, selos, cores da marca, fundo, véu, textos, cartões, formulário, botões e links. Há opção para mostrar textos, tópicos e selos no celular. A imagem de fundo aceita JPG, PNG ou WebP até 700 KB; a tela pode ser aberta para conferência depois de salvar.
- Cada tela pode ter banner opcional com imagem, título, descrição, link local ou HTTPS, identificação de patrocínio e anunciante, e datas de início/fim inclusivas (horário de São Paulo). A ativação é verificada no carregamento e periodicamente enquanto a tela está aberta. Uma campanha ativa patrocinada exige identificação do anunciante. O banner e o fundo são guardados como imagens locais; o limite de armazenamento do navegador pode impedir o salvamento.
- A configuração é salva em `ct-acesso-visual-v1`, por cidade e por tela, e existe opção de restaurar o padrão. É uma demonstração local: não há publicação compartilhada, armazenamento de mídia no servidor, agenda central, contratação, cobrança, aprovação comercial ou rotação entre campanhas. A versão real deverá implementar permissões de administrador, persistência, upload seguro, agendamento e contratação no backend.
- Testes de regras: `atributos.test.ts` e `acessoVisual.test.ts`. Jornadas: `e2e/configuracao-acesso-atributos.spec.ts`, incluindo configuração e banner, isolamento entre telas, atributos/variações após moderação e produto novo aprovado. Os resultados devem ser verificados novamente a cada mudança.

### 13.17 Fontes locais e build na Vercel (Codex, 23/11/2026)

**Implementação e assinatura: Codex**, a pedido do responsável pelo produto, em 23/11/2026. Esta seção complementa os ajustes e a autoria das seções 13.15 e 13.16.

- Durante uma tentativa de implantação na Vercel, o build falhou na etapa `next/font/google` relacionada à fonte Inter. O trecho de log fornecido mostrava a falha do carregador, mas não incluía a mensagem inicial completa; portanto, a causa exata da falha remota não foi confirmada. Antes da alteração, `next/font/google` buscava as fontes durante o build, introduzindo uma dependência de rede nessa etapa.
- Para eliminar essa dependência de download e preservar a identidade visual, o Codex incluiu as fontes variáveis oficiais **Inter** e **Outfit** em `apps/web/src/fonts/` e trocou `src/app/[tenant]/layout.tsx` para `next/font/local`. São mantidas as variáveis `--font-inter` e `--font-outfit`, `display: swap` e os pesos variáveis de 100 a 900. Não é necessário usar fontes externas no navegador ou baixar Google Fonts durante a compilação.
- Os arquivos `Inter-Variable.ttf` e `Outfit-Variable.ttf` vieram do repositório oficial Google Fonts. A documentação de origem está em `apps/web/src/fonts/README.md`, e as licenças SIL Open Font License 1.1 estão em `LICENSE-Inter.txt` e `LICENSE-Outfit.txt`; mantê-las ao redistribuir as fontes.
- **Validação local:** o build de produção foi executado com `NEXT_DIST_DIR=.next-verificacao`, `DEFAULT_TENANT=cianorte` e `NEXT_PUBLIC_DEMO_MODE=true`. A compilação, o lint, a checagem de tipos e a geração das 81 páginas foram concluídos com sucesso. Não há confirmação neste registro de que um novo deployment na Vercel tenha sido concluído; verificar o log e o commit do deployment real.
- **Configuração discutida para a Vercel:** repositório `AranhaLab/cianorte-tem`, diretório raiz `apps/web`, framework Next.js e comandos de build/instalação padrão. Para apresentação da demonstração, foram sugeridos `DEFAULT_TENANT=cianorte` e `NEXT_PUBLIC_DEMO_MODE=true`; esse modo ativa simulações e não torna o projeto pronto para uso comercial real. Não configurar API ou banco fictícios como se fossem serviços existentes.
- Os ajustes e a correção das fontes foram enviados à branch `feat/migra-front-next` do repositório `AranhaLab/cianorte-tem`; a correção das fontes corresponde ao commit `8af0076`. A Vercel só recebe a correção se o deployment usar um commit que a contenha. O envio anterior ao `origin` pessoal foi recusado por permissão, e o remoto local continuou apontando para `ViniciusAranhaQA/cianorte-tem`; conferir destino, branch e histórico atuais antes de enviar ou mesclar novamente.

**Assinado: Codex — implementação e documentação, 23/11/2026.**

### 13.18 Editor das telas de acesso com prévia ao vivo (26/11/2026)
- **[DECIDIDO pelo PO]** Admin › Telas de acesso virou uma lista das 4 telas (Entrada e Cadastro do comprador e do lojista), cada uma com "Personalizada" ou "Padrão", "Campanha no ar", **Editar com prévia** e **Abrir tela ↗**.
- **Editor em tela cheia** em `/admin/acesso/editor?tela=<tela>`, sem o menu lateral do admin (`EstruturaAdmin`):
    - Barra do topo: "Voltar ao admin", troca de tela, prévia em **Computador** (1440 × 900) ou **Celular** (390 × 844), situação ("Alterações não salvas" / "Tudo salvo"), "Abrir tela", "Restaurar padrão" (pede confirmação) e "Salvar configuração" (só com alterações).
    - Esquerda: as mesmas ferramentas de antes (§13.16), em blocos recolhíveis.
    - Direita: a **página de acesso real** num iframe do tamanho do aparelho, reduzida para caber. Cada alteração aparece na hora; nada vai para a tela real até salvar.
    - Sair, trocar de tela ou fechar a aba com alterações não salvas pede confirmação.
    - Celular e tablet (< 900 px): botões "Configurar" e "Prévia" alternam os dois painéis.
- **Como a prévia funciona:** o iframe abre `/entrar?previa=1` (ou a tela escolhida). A página avisa que está pronta e o editor manda a configuração em edição por `postMessage`, só para a própria origem (`lib/regras/previaAcesso.ts`, `hooks/usePreviaAcesso.ts`). Na prévia a página fica `inert` (só para ver) e o banner de cookies não aparece.
- **Segurança (§15):** só as 4 telas de acesso com `?previa=1` podem ser abertas num iframe, e só pela própria origem (`X-Frame-Options: SAMEORIGIN` e `frame-ancestors 'self'`). Todo o resto continua com `DENY` / `'none'`.
- O banner ligado mas fora do período aparece na prévia como fica hoje (oculto), com um aviso no editor.
- **Testes:** Vitest (`previaAcesso.test.ts`) e Playwright (`e2e/configuracao-acesso-atributos.spec.ts`: abre o editor sem menu lateral e confere a prévia mudando antes de salvar).

### 13.19 Destaque no painel do lojista e estado para continuar (27/11/2026)
- **[DECIDIDO pelo PO]** Painel › Visão geral: o bloco "O que precisa da sua atenção" fica em destaque para não passar despercebido. Fundo `marinho-2` (o mesmo do topo das categorias), texto branco, pesponto, ícone de alerta em círculo na cor do acento, cada item com ícone em caixa clara e realce ao passar o mouse. Textos no singular quando o número é 1 ("1 pedido esperando separação"). Arquivo: `components/painel/TelasOperacao.tsx` (PR #7).

**Estado do repositório para quem continuar (Claude ou Codex)**
- O repositório foi renomeado para **`AranhaLab/mkt-local`** (o endereço antigo `AranhaLab/cianorte-tem` redireciona). Nesta pasta (`AranhaProjects/mkt-local`) o `origin` já aponta para ele. Site publicado: `mkt-local.vercel.app`, com deploy automático do `main` (projeto `mkt-local` do time AranhaLab na Vercel).
- O push usa a credencial salva no Gerenciador de Credenciais do Windows (conta com acesso à AranhaLab). Se ela sumir, abre uma janela de login do GitHub que o dono do projeto precisa concluir; rodar o push numa aba de terminal visível ajuda.
- A conta do GitHub CLI (`gh`) desta máquina, `vinicius-aranha-tl`, **não é colaboradora** da AranhaLab: não consegue enviar nem abrir PR. O PR é aberto pelo link que o GitHub devolve no push.
- Padrões: branch `<tipo>/<descricao-curta>` saindo do `main`; commit `#<descrição curta>`; título do PR `[<tipo>] - <Descrição>` (tipos `feat`, `fix` ou `bug`); nada de assinatura de IA em commits e PRs.
- **Cuidado com o Prettier:** vários arquivos não estão formatados e usam fim de linha CRLF. Rodar `prettier --write` numa pasta inteira reformata arquivos que você não alterou; formate só os arquivos editados.
- **Builds e testes:** `npm run demo -- <porta>` para apresentar (build em `.next-demo-<porta>`); Playwright usa `.next-e2e`. O build às vezes inclui as pastas `.next-*` no `tsconfig.json`; não comitar essa alteração.
- **Teste intermitente conhecido:** em `e2e/configuracao-acesso-atributos.spec.ts`, "atributos e variações aprovados viram filtros da categoria" às vezes falha no celular (o clique em "Editar" do produto não abre o editor). Passa ao rodar de novo; a causa não foi investigada. O mesmo sintoma apareceu em 16/12/2026 em `e2e/editor.spec.ts` ("preço vale na hora…", desktop): o clique em "Editar" não abriu o editor e passou ao rodar de novo. Provável causa comum: clique antes da hidratação da lista de produtos do painel.
- Em 17/12/2026, na execução paralela, o teste do carrossel no celular tentou selecionar o segundo anúncio quando ele já estava ativo. Os testes de vitrines nas duas larguras e de publicação em Classificados no desktop excederam o tempo. Os quatro passaram na repetição com um worker.

### 13.20 Marca genérica MKT Local para apresentações (27/11/2026)
- **[DECIDIDO pelo PO]** Para apresentar a investidores, sócios e clientes sem o nome da cidade, o sistema se chama **MKT Local** (MKT = marketplace). Mudam só o nome do sistema, o logo e as cores; produtos, lojas, fotos, categorias, anúncios e textos que citam Cianorte continuam iguais.
- **Logo:** "MKT" + etiqueta vermelha "Local", no mesmo formato da etiqueta "Tem" (pesponto e bolinha). Assim a troca para "Cianorte Tem" mantém a referência visual.
- **Paleta (opção A escolhida pelo PO):** chumbo no lugar do azul-marinho (cabeçalho, rodapé e títulos `#1E2125`), botões e links em chumbo (`#2B2F36`), fundos em cinza claro (`#F4F4F5`) e vermelho (`#C8102E`) só na etiqueta, nas ofertas e nos alertas. O verde de "loja local" e de sucesso continua.
- **Como funciona:**
    - `src/mocks/identidades.ts` guarda as identidades `cianorte-tem` (azul aprovado) e `mkt-local`, cada uma com marca, logo, acento e paleta.
    - `src/mocks/tenants.ts` escolhe a identidade da cidade (`IDENTIDADE_CIANORTE`). **Para lançar em Cianorte, troque `'mkt-local'` por `'cianorte-tem'`**; nada mais muda.
    - Os tokens `marinho`, `azul`, `linho`, `borda`, `sobre-marinho` e `neutro` do Tailwind viraram variáveis CSS (`--c-*`). A paleta de Cianorte entra no `:root` (padrão) e a da identidade da cidade é aplicada no `<html>` pelo layout, como o acento. Os nomes das classes não mudaram.
    - `Marca` recebe `nome` e `etiqueta` de `tenant.logo`. O ícone do app (PWA), o manifest, a cor do tema do navegador e as cores iniciais das telas de acesso seguem a identidade.
    - Maringá continua como "Maringá Tem", com a paleta padrão (placeholder).
- **Atenção:**
    - A foto de fundo do login mostra o site antigo, com "Cianorte Tem" escrito na tela do notebook. Para apresentar sem o nome da cidade, trocar a foto.
    - Telas de acesso já personalizadas no admin guardaram as cores antigas no navegador; use "Restaurar padrão" no editor para pegar a paleta nova.
    - O título das telas de acesso ainda diz "Tudo o que Cianorte tem" (texto da cidade, permitido pelo PO).

### 13.21 "Não encontrado" volta a responder 404 (27/11/2026)
- **Problema:** desde o commit 2920cea, um produto, categoria, loja ou aba de conta inexistente (e produto de outra cidade, como `/p/p1` em maringa.) mostrava a página "não encontrado" com status **200**. Isso quebrava o isolamento entre cidades (§13.3), o SEO e o teste "white label" de `e2e/compra.spec.ts`.
- **Causa:** o `loading.tsx` na raiz da cidade (`src/app/[tenant]/loading.tsx`) colocava todas as páginas num carregamento progressivo; o Next enviava o status 200 antes de a página descobrir que não existia.
- **Correção:** a tela de carregamento saiu da raiz e foi para as seções que nunca respondem "não encontrado": `(comprador)/busca`, `ofertas`, `categorias`, `lojas`, `painel` e `admin`.
- **Regra:** não pôr `loading.tsx` na raiz da cidade nem acima de `p/[produto]`, `c/[categoria]`, `loja/[loja]` ou `conta/[aba]`. Produto e loja são ISR (abrem rápido) e a categoria é renderizada no servidor em cerca de 0,1 s.
- A cor do tema do navegador (`theme-color`) da identidade vai como `<meta>` no layout da cidade, com `viewport` estático (sem `generateViewport` assíncrono, por precaução).

### 13.22 Produto e loja respondiam 404 na Vercel (14/12/2026)
- **Problema:** no site publicado (`mkt-local.vercel.app`, projeto `mkt-local` do time AranhaLab), toda página de produto e de loja respondia 404. Home, categorias, busca e ofertas funcionavam. Localmente (`next start`) tudo abria, por isso o erro passou nos testes.
- **Causa:** `export const dynamicParams = false` no layout da cidade (`src/app/[tenant]/layout.tsx`) vale também para as rotas abaixo dele. O build não gerou nenhuma página de produto ou loja (o `generateStaticParams` devolve os 74 produtos, mas o Next não pré-renderizou nenhum; causa exata não confirmada), e com `dynamicParams = false` a Vercel recusa o que não foi gerado. O servidor local é mais tolerante e renderizava mesmo assim.
- **Correção:** a linha saiu do layout. Produto e loja passam a ser renderizados sob demanda e ficam em cache (ISR de 60 s e 5 min). Pôr `dynamicParams = true` só na página não resolve: o valor do layout prevalece.
- **Isolamento continua:** cidade não cadastrada é recusada pelo middleware e por `getTenant()`; produto ou loja de outra cidade e id inexistente respondem 404 pela própria página.
- **Como conferir:** `.next*/prerender-manifest.json`, em `dynamicRoutes`, deve mostrar `fallback: null` para `/[tenant]/p/[produto]` e `/[tenant]/loja/[loja]`. Depois do deploy, `/p/p1` e `/loja/vale-azul` devem responder 200.

### 13.23 Classificados e busca de estabelecimentos próximos (16/12/2026)

- **[DECIDIDO pelo PO]** O MKT Local tem duas áreas além da compra de produtos de lojas: **Classificados** para anúncios gratuitos entre pessoas e **Perto de mim** para encontrar comércio e serviços pelo mapa, incluindo oficinas.
- **Classificados:** anúncios gratuitos de pessoas, com negociação direta pelo WhatsApp. Categorias, estado do item, login obrigatório para anunciar, "Meus anúncios" e as faixas CL1/CL2 estão em §13.25.
- **Perto de mim:** busca por nome, atividade ou bairro. Com autorização de GPS, ordena pela distância aproximada em linha reta. A busca também funciona sem GPS. A posição do visitante fica na tela durante a consulta; a distância do diretório é independente do frete.
- **Cadastro da unidade:** o lojista pode indicar a atividade e marcar o ponto por GPS ou pelo mapa no cadastro da matriz e de filiais. A alteração de endereço limpa o ponto anterior. Na demonstração, unidades aprovadas de uma loja visível com o ponto marcado entram no diretório do mesmo navegador. Os exemplos existentes são fictícios.
- **[PENDENTE]** Para uso público, persistir anúncios e pontos no servidor por cidade e responsável, com moderação de anúncios, controle de publicação e armazenamento de mídia. O mapa da demonstração usa OpenStreetMap.
- **[DECIDIDO pelo PO 16/12/2026] Navegação por áreas e animações:**
    - Celular: Sacola e Entrar/Conta saem da barra de baixo e vão para o topo, com o atalho "Categorias" na barra de ofertas. A barra de baixo mostra Marketplace, Classificados e Perto de mim (`MenuAreas.tsx`); no computador, as três áreas viram abas abaixo do cabeçalho.
    - Entrada suave do conteúdo de cada área (`ConteudoArea.tsx`) e números do painel que sobem até o valor (`IndicadoresAnimados.tsx`), com a biblioteca `framer-motion`, aprovada pelo PO. Tudo respeita "reduzir movimento" (`useMovimentoReduzido`).
    - Painel › Visão geral ganhou o bloco de pedidos por situação (`PedidosPorSituacao.tsx`).
    - Testes: `e2e/classificados-perto.spec.ts` e `e2e/menu-areas-motion.spec.ts`; a checagem de alvos de toque passou a olhar a navegação "Áreas do marketplace".
- **[DECIDIDO pelo PO 16/12/2026] Mapa com ícones, rota e mapa grande:**
    - Cada ponto do mapa e da lista mostra o ícone da atividade em vez de número: igreja, chave (oficina), talheres (restaurante), carrinho (mercado), remédio (farmácia) etc.; atividade sem regra vira sacola (comércio). Regras em `iconeAtividade` (`lib/regras/rota.ts`).
    - Com "Usar minha localização", o lugar escolhido ganha a **rota de carro pelas ruas** desenhada no mapa, com distância e tempo estimado sem trânsito ("3,2 km · 8 min de carro"). A lista continua em linha reta. Destino a mais de 50 km não pede rota. Falha do serviço mostra a distância em linha reta. "Abrir no mapa" passa a abrir o trajeto no OpenStreetMap.
    - **Ver mapa grande** abre o mapa em tela cheia dentro da plataforma, com "Voltar para a lista" (também Esc), o trajeto e o resumo da rota.
    - **Privacidade:** a posição só sai do aparelho para calcular a rota, depois do toque em "Usar minha localização", sem cookies nem referer.
    - **[PROPOSTA] Serviço de rota da demonstração:** servidor público de demonstração do OSRM (`router.project-osrm.org`, liberado no `connect-src` da CSP), sem garantia de disponibilidade nem limite contratado. **[PENDENTE]** Produção: provedor pago (Google Routes ou Mapbox Directions) chamado pelo back-end, com chave fora do navegador e trânsito em tempo real.
    - Testes: `rota.test.ts` e `e2e/classificados-perto.spec.ts` (serviço de rota simulado).

### 13.24 Banner principal da home em destaque (16/12/2026)
- **[DECIDIDO pelo PO]** Na home do marketplace, o carrossel H1 ficou grande e de ponta a ponta, como nos grandes marketplaces: a parte de baixo da foto se dissolve na cor da página e a fileira de atalhos de categoria, num cartão branco, sobe por cima dessa faixa. Vale só para a home.
- **Tamanho:** 360 px de altura no celular e 500 px a partir de 900 px. O texto do anúncio fica alinhado ao container da página (`max-w-container`).
- **Sem cobrir informação:** o conteúdo do slide tem espaço reservado embaixo (`pb-[150px]`, `lg:pb-[230px]`); indicadores e "Pausar anúncios" ficam dentro do banner, logo acima do cartão. O cartão sobe 76 px no celular e 136 px no computador (`AtalhosCategorias` com `sobreposto`).
- **Setas:** só no computador, nas bordas do container, com o texto afastado delas (`lg:px-[72px]`). No celular as setas cobriam o título; o controle manual é deslizar ou tocar no indicador.
- **Ponta a ponta sem rolagem lateral:** o banner usa `mx-[calc(50%-50vw)]` e o `<main>` do comprador tem `overflow-x-clip` (corta a sobra da barra de rolagem sem quebrar o cabeçalho fixo).
- **Teste:** `e2e/anuncios-categoria.spec.ts` usa a seta no computador e o indicador no celular.

### 13.25 Classificados para todos: categorias, conta e faixas pagas (16/12/2026)
- **[DECIDIDO pelo PO]** Classificados são para pessoas comuns, de **produto e serviço** (pintura, pedreiro, diarista, bolos, aulas, usados…). O marketplace continua sendo das lojas.
- **[DECIDIDO pelo PO] Dois grupos com subcategorias** (`GRUPOS_CLASSIFICADOS` e `CATEGORIAS_CLASSIFICADOS` em `lib/regras/classificados.ts`, cada um com ícone):
    - **Serviços:** Reformas e reparos, Limpeza e diaristas, Beleza e estética, Aulas e cursos, Fretes e mudanças, Pets: banho, tosa e cuidados.
    - **Produtos:** Bolos, doces e marmitas, Veículos, Imóveis, Eletrônicos, Casa e móveis, Moda e acessórios, Esporte e lazer, Animais e acessórios, Outros.
    - Regra para classificar: é **serviço** o que a pessoa faz (banho e tosa, frete, pintura); é **produto** o que se entrega e muda de dono (imóvel, veículo, eletrônico, móvel, roupa, filhote ou hamster à venda). Comida caseira fica em Produtos. O grupo vem da `natureza` da categoria (`grupoDe`); categoria nova só precisa da natureza certa.
    - A categoria é obrigatória no anúncio; o formulário lista as categorias separadas por Serviços e Produtos.
- **Estado do item:** Novo ou Usado, obrigatório só em produtos (`exigeEstado`). Em Serviços o filtro de estado some. O rótulo da negociação muda pela natureza: serviço "Oferece serviço"/"Procura serviço", comida "Sob encomenda", produto "À venda"/"Procura-se".
- **Filtros:** no computador, menu lateral; no celular, o mesmo painel abre pelo botão "Filtros" (renderizado uma vez só, sem ids repetidos). Ordem:
    - Categorias: Todas › Serviços › subcategorias e Produtos › subcategorias. Tocar no grupo filtra o grupo inteiro e abre as subcategorias; tocar na subcategoria filtra só ela. Contagens por grupo e por subcategoria.
    - Negociação (Todos, Ofertas e vendas, Procura-se), Estado do item (Qualquer, Novo, Usado), Bairro e Valor mínimo/máximo.
    - **Bairro com localização atual:** "Usar minha localização" ordena os anúncios do mais perto para o mais longe, mostra "≈ X km" no cartão, diz de qual bairro a pessoa está perto e permite limitar a 2, 5 ou 10 km. A distância é em linha reta até o **centro aproximado do bairro** do anúncio (o anúncio nunca informa endereço). Bairro sem centro conhecido fica no fim e sai quando há limite. Centros em `CENTROS_BAIRROS` (`mocks/classificados.ts`, aproximados); a posição fica só na tela.
    - Anúncio pausado nunca aparece na lista pública. `?q=` busca e `?cat=` abre numa categoria.
- **Anunciar exige conta** de comprador (não precisa ser lojista). Sem login, "Anunciar grátis" vai para Entrar com `?next=/classificados?anunciar=1` e volta com o formulário aberto. O WhatsApp vem preenchido com o celular da conta.
- **Conta › Meus anúncios** (`/conta/anuncios`): lista os anúncios da pessoa (`autorId`) com Novo anúncio, Editar, Pausar/Reativar e Excluir (pede confirmação). Na lista pública, o próprio anúncio leva o selo "Seu anúncio".
- **Faixas pagas [PROPOSTA]:** **CL1** no topo (1200 × 220, R$ 300/dia) e **CL2** no meio da lista, depois dos 6 primeiros anúncios (1200 × 180, R$ 150/dia), compra direta, até 2 lojas revezando. Aparecem no mapa "Classificados" do Painel › Anúncios, com a mesma arte, moderação e selo "Patrocinado" das outras vagas. Valores a confirmar com a tabela comercial.
- **Demonstração:** 25 exemplos fictícios, a maioria com foto (`public/classificados`, lista em `fotos-mock.json`, script `baixar-fotos-mock.mjs`). Anúncios novos ficam no navegador (`ct-classificados-v1-<cidade>`, `stores/classificados.ts`); os salvos no formato antigo (categoria por nome) são convertidos ao carregar (`normalizarClassificado`).
- **[PENDENTE] Para uso real:** API e banco por cidade e autor, moderação de anúncios, denúncia, limite de anúncios por pessoa, upload de foto em armazenamento privado com checagem do tipo real, expiração de anúncios antigos e base real de bairros com coordenadas.
- **Testes:** Vitest (`classificados.test.ts`: grupos, normalização, filtros, contagens, proximidade) e Playwright (`e2e/classificados-perto.spec.ts`: login obrigatório, estado do item, Meus anúncios, Serviços/Produtos com subcategorias, localização e faixas CL1/CL2), além de acessibilidade em `/classificados`.

**Passagem para o Codex (16/12/2026): estado das entregas de Classificados e Perto de mim**
- Duas branches, cada uma com seu PR para o `main` (as duas já foram mescladas):
    - `feat/classificados-categorias`: tudo desta seção (§13.25) e a barra inferior fixa no rodapé do celular (§5.1, `MenuAreas.tsx` e `Rodape.tsx`).
    - `feat/perto-de-mim-rotas`: ícones por atividade no mapa, rota de carro pelas ruas (OSRM de demonstração, liberado no `connect-src`), "Ver mapa grande" em tela cheia. Documentado no fim de §13.23. Arquivos: `lib/regras/rota.ts`, `hooks/useRota.ts`, `components/localizacao/MapaGrande.tsx` e `MapaLocal.tsx`.
    - As duas mesclam sem conflito, em qualquer ordem. O `Icone.tsx` tem os mesmos ícones novos nas duas (alteração idêntica, de propósito).
- Foram feitas em worktrees separados (`AranhaProjects/mkt-local-trabalho` e `AranhaProjects/mkt-local-perto`, com `apps/web/node_modules` como junção para o da pasta principal), porque a pasta principal tinha uma alteração não comitada de outra pessoa (`suavizarTopo` no `HeroAnuncios`), que não foi tocada. Depois do merge, os worktrees podem ser removidos com `git worktree remove`.
- Validação na entrega: lint e typecheck sem erros, Vitest todo verde, Playwright de Classificados, Perto de mim e acessibilidade verde em 390 e 1440 px, conferência visual nas duas larguras sem rolagem lateral. Na suíte completa em paralelo, testes do editor de produto, estoque e admin falharam por lentidão da máquina e passaram ao rodar de novo com `--workers=2` (ver o intermitente conhecido em §13.19).
- **Próximos passos sugeridos:** confirmar com o PO os valores de CL1/CL2 e da tabela de vagas; escolher o provedor pago de rotas (Google Routes ou Mapbox) para produção; levar anúncios, bairros e pontos para a API quando o back-end existir.

### 13.26 Checkout com conta no próprio fluxo e ajustes de navegação (17/12/2026)

- O checkout tem cabeçalho simplificado. O resumo exibe miniaturas, quantidades, subtotal, frete e total. No desktop ele acompanha a compra ao lado do formulário e no celular fica acima das etapas.
- O bloco Contato reutiliza os formulários de login e cadastro. A identificação mantém a sacola e os campos de endereço já preenchidos na tela. O frete continua calculado por loja e a revisão das condições continua antes da confirmação.
- No celular, o aviso de cookies fica no fluxo das telas de acesso e do checkout para manter os botões dos formulários clicáveis.
- Em Classificados, Mínimo e Máximo aparecem logo abaixo de Serviços e Produtos. No desktop, a sombra das curvas da aba Marketplace é recortada para não invadir o degradê do banner.
- Buscas recentes geram sugestões na home e na sacola com os cookies opcionais aceitos, inclusive para visitantes. O navegador guarda até 32 IDs de produtos por cidade, sem guardar o texto digitado. Produtos indisponíveis, já na sacola ou em pedidos pagos ficam fora das sugestões. Limpar as buscas ou revogar a permissão apaga os IDs salvos.

## 14. Infraestrutura **[DECIDIDO 18/11/2026]**

- **Servidor:** uma VPS. **Tudo roda em Docker** (front, back, banco e serviços futuros). Qualquer máquina sobe o ambiente inteiro com `docker compose`, o que facilita trocar de máquina ou receber um novo desenvolvedor.
- **Serviços** (`docker-compose.yml`):

| Serviço | Imagem | Exposto à internet | Observação |
| --- | --- | --- | --- |
| `proxy` | Caddy 2 | Sim (80/443) | HTTPS automático (Let's Encrypt) para os domínios de cada cidade. Repassa o host intacto. |
| `web` | `apps/web/Dockerfile` | Não | Next standalone, usuário sem root, sistema de arquivos só leitura. |
| `api` | `apps/api/Dockerfile` (fase 2) | Não | NestJS. Entra no mesmo domínio em `/api` (sem CORS, cookie first-party). |
| `db` | Postgres 17 | **Nunca** | Volume persistente `pg_data`. Acesso administrativo só por túnel SSH. |

- Comandos: só o front com `docker compose up -d --build web proxy`; com back-end com `docker compose --profile backend up -d --build`.
- **Pendências:** provedor da VPS, backup automático do Postgres (dump diário fora da VPS + teste de restauração), monitoramento/alertas, CI/CD (build da imagem e deploy) **[PENDENTE]**.
- Certificado coringa (`*.cianortetem.com.br`) exige desafio DNS no Caddy. Enquanto isso, cada domínio entra em `DOMINIOS_WEB` **[PROPOSTA]**.

## 15. Segurança

**Já aplicado no front:**
- Cabeçalhos em todas as rotas: CSP, HSTS, `X-Frame-Options: DENY` (exceção: prévia das telas de acesso, só pela própria origem, §13.18), `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP. `X-Powered-By` removido.
- A CSP é estática para manter o cache por cidade (ISR). Por isso `script-src` aceita `'unsafe-inline'`, que o Next exige sem nonce. **[PROPOSTA]** Reavaliar nonce quando o checkout for implementado.
- Dependências sem vulnerabilidades conhecidas (`npm audit` = 0). O `postcss` interno do Next foi forçado para a versão corrigida via `overrides`.
- Container: imagem mínima (alpine), usuário sem root, `read_only`, `cap_drop: ALL`, `no-new-privileges`, healthcheck.
- Segredos: só em `.env` (fora do Git). Variáveis `NEXT_PUBLIC_*` vão para o navegador, então **nunca** contêm segredo.
- Painel com `noindex`.

**Regras para o back-end e para as próximas etapas:**
- **Sessão:** cookie `httpOnly`, `Secure`, `SameSite=Lax`, emitido pela API. **Nunca** token em `localStorage`. Proteção CSRF nas rotas que alteram dados.
- **Autorização por recurso no servidor** (PRD-01): todo acesso confere tenant + dono. O front esconder um botão não é segurança.
- **Senhas:** Argon2id (ou bcrypt com custo ≥ 12), limite de tentativas e bloqueio progressivo no login, recuperação por link de uso único.
- **Pagamento:** cartão tokenizado no SDK do provedor (PCI). Número e CVV nunca passam pelo nosso servidor. Webhook com assinatura verificada e idempotente.
- **API de estoque:** chave por loja guardada só como hash, `Idempotency-Key`, rate limit (60 req/min), HMAC nos webhooks de saída.
- **Entrada:** validação de esquema em toda rota (DTO), consultas parametrizadas (ORM), upload com checagem de tipo real e tamanho e armazenamento fora da pasta pública.
- **LGPD:** criptografia em repouso para CPF e dados sensíveis, logs sem dados pessoais, registro de consentimento, trilha de auditoria de ações sensíveis.
- **Operação:** firewall da VPS liberando só 22 (com chave SSH, sem senha), 80 e 443; atualizações automáticas de segurança do SO; `npm audit` e atualização de imagens no CI.

## 16. Incorporado da revisão do protótipo "Tem Logo Ali" (18/11/2026)

O protótipo anterior (pasta `Marketplace-Local`, v0.16, com 26 documentos) foi revisado. Estes pontos dele entraram no Cianorte Tem:

- **Primeira visita:** um modal pede "Onde você quer receber?" (cidade + CEP da rua), sem bloquear a navegação. A escolha fica guardada no aparelho e preenche o endereço no cadastro.
- **Adicionar rápido:** botão "+" no card. Produto com variação leva à página do produto para escolher a opção.
- **Sacola lateral:** abre ao adicionar, agrupada por loja, com subtotal e atalho para fechar a compra.
- **Frete grátis por loja:**
    - **[PROPOSTA]** cada loja define um valor mínimo (ex.: R$ 120, R$ 150, R$ 199);
    - a sacola mostra "Faltam R$ X para frete grátis nesta loja" com barra de progresso;
    - o custeio do frete grátis é da loja;
    - regras globais de cupom e frete grátis da plataforma: **[PENDENTE: PO-08]**.
- **Faixa utilitária no topo** (desktop): "Seu comércio também tem lugar aqui — Quero vender" e "Painel do lojista".
- **Painel → Financeiro:**
    - mostra vendas, comissão, taxa de pagamento, líquido, disponível e a liberar, com o extrato por pedido;
    - o frete não paga comissão;
    - os percentuais usados (10% e 2%) são ilustrativos.
- **Painel → Vitrine da loja:**
    - **só para lojas Oficiais e Indicadas**;
    - módulos ordenáveis: banner horizontal, mosaico (até 4 imagens), produtos em carrossel, produtos em grade, categorias da loja e vídeo vertical;
    - sem HTML, CSS ou JavaScript;
    - se a loja perder o selo, a página volta ao padrão e os módulos ficam guardados;
    - mídias passam por moderação.
- **Painel → Equipe:** cada pessoa tem login próprio e permissões por área (Pedidos, Produtos, Estoque, Financeiro, Anúncios, Equipe). Ações sensíveis ficam na auditoria.
- **Aviso de preço comparado** (doc 08 do protótipo):
    - ao digitar o preço, a loja vê se está abaixo, dentro ou acima das ofertas equivalentes de **todo o marketplace**, sem frete;
    - o aviso é só informativo: não bloqueia nem reajusta;
    - equivalência por GTIN/EAN validado, nunca só pelo título.

**Já entregue depois desta revisão:** área de Administração (§7.11), chat pós-compra e área de downloads (§5.8) e logística da loja (§7.4). Seguem pendentes, do protótipo anterior: cupons, notificações por e-mail/WhatsApp e vitrines globais da home (§12).

**Divergência a resolver:** o doc 09 do protótipo anterior fala em "mais de 200 pedidos em um dia" para o selo Indicada. O PRD v0.2 (mais recente) fala em 100. Este projeto segue o **PRD (100)** até decisão do PO.

## 17. Agentes, skills e Codex (harness) **[DECIDIDO pelo PO 16/12/2026]**

O trabalho no repositório segue o mesmo padrão para o Claude e para o **Codex**, que passa a ser o agente principal de desenvolvimento. O padrão está em arquivos versionados; nenhum agente depende de memória de conversa.

**Pontos de entrada**
- `CLAUDE.md` (este arquivo): regras de negócio, decisões e armadilhas. Lido pelo Claude.
- `AGENTS.md` (raiz): lido automaticamente pelo Codex. Aponta para este arquivo e para as skills, e repete as regras do dono (Git, PR, idioma, aprovações), porque o Codex não lê as instruções pessoais do Claude.

**Dois agentes principais, cada um com a sua skill**

| Agente | Arquivo | Skill | Faz |
| --- | --- | --- | --- |
| Arquiteto e desenvolvedor sênior | `.claude/agents/arquiteto-dev.md` | `.claude/skills/desenvolvimento/SKILL.md` | Planeja, implementa, corrige bugs pela causa raiz, roda os gates, revisa o próprio diff e atualiza este arquivo. |
| Engenheiro de testes | `.claude/agents/engenheiro-testes.md` | `.claude/skills/testes/SKILL.md` | Cria e mantém Vitest e Playwright (390 e 1440 px), regressão de bug, acessibilidade, investiga falhas e confere o site publicado. |

- **Revisores de apoio** (somente leitura): `code-reviewer` em toda mudança funcional e `security-reviewer` em autenticação, tenant, dados pessoais, pagamento, upload, CSP/cabeçalhos e estoque.
- **Orquestração:** `.claude/skills/marketplace-workflow/SKILL.md` define a sequência: entender → planejar (aprovação do escopo) → implementar (`arquiteto-dev`) → testar (`engenheiro-testes`) → corrigir → revisar → gates → documentar → entregar.
- Os agentes genéricos `developer` e `qa-engineer` do harness v1 foram substituídos por esses dois. A pasta `agent-harness/` guarda o pacote original e não é usada.

**O que a skill de desenvolvimento garante:** mapa da arquitetura (`lib/api` como única porta de dados, `lib/regras` puras com teste, tokens, tenant), regras inegociáveis (centavos, isolamento por cidade, 44 px, sem rolagem lateral, movimento reduzido), armadilhas do Next já pagas (§13.21 e §13.22), fluxo de correção de bug com reprodução e regressão, ambiente Windows, gates, Git/PR e formato de entrega.

**O que a skill de testes garante:** pirâmide do projeto, padrões de Vitest e Playwright (helpers de `e2e/ajuda.ts`, seletores por papel e rótulo, escopo em `main`, sem `waitForTimeout`), comandos, classificação de falha (defeito, teste desatualizado, intermitente, ambiente), verificação do site publicado e relatório de evidência.

**Gates (CI e local):** lint, typecheck, Vitest e build (`scripts/harness-quality.sh`, rodado pelo `.github/workflows/quality.yml` em todo PR) mais E2E da área. Política e classificação demo/integração/produção: `docs/harness/quality-policy.md`.

**Manutenção:** regra técnica nova ou armadilha descoberta entra aqui (§13.x) e, se mudar o "como fazer", também na skill correspondente. Agente e skill nunca contradizem este arquivo; em conflito, este arquivo vale.
