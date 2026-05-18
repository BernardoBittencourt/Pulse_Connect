# Tarefas da Sprint — Artefatos 7, 8 e 9

> **Contexto:** O Artefato 6 já foi criado. Este documento lista as tarefas para os artefatos 7, 8 e 9, organizadas para distribuição entre os membros da equipe. Cada tarefa tem Título, Descrição, DoR, DoD e Critérios de Aceite.

---

## ARTEFATO 7 — Guia de Estilos + Protótipo de Alta Fidelidade (WAD 3.4 e 3.5)

---

### TAREFA 7.1 — Criar o Guia de Estilos da aplicação

**Descrição**
Definir e documentar a identidade visual da plataforma Pulse Mais: paleta de cores com funções semânticas (primária, secundária, feedback, neutras), tipografia (famílias de fontes, tamanhos, pesos e usos), e iconografia. O resultado deve ser inserido na seção 3.4 do WAD com imagens e códigos de cor.

**DoR — Definition of Ready (o que precisa estar pronto antes de começar)**
- [ ] Wireframes de média fidelidade aprovados (seção 3.3 do WAD)
- [ ] Acesso ao Figma do grupo liberado para o responsável
- [ ] Referências visuais da identidade da Pulse Mais consultadas (site, apresentações institucionais)
- [ ] Decisão tomada sobre qual ferramenta usar para exportar a paleta (Figma Styles, Coolors etc.)

**DoD — Definition of Done (quando a tarefa está concluída)**
- [ ] Paleta de cores documentada com pelo menos 5 cores e seus códigos HEX
- [ ] Tipografia definida com nome da fonte, tamanhos (heading, body, caption) e casos de uso
- [ ] Seção 3.4.1 (Cores) e 3.4.2 (Tipografia) do WAD preenchidas com texto descritivo
- [ ] Pelo menos uma imagem ilustrativa da paleta inserida no WAD
- [ ] Subseção 3.4.3 (Iconografia) preenchida ou explicitamente marcada como "não se aplica" com justificativa

**Critérios de Aceite**
1. A paleta de cores possui ao menos as categorias: cor primária, cor secundária e cor de fundo — cada uma com código HEX e função descrita.
2. A tipografia documenta ao menos 1 família de fonte com 3 variações de tamanho (títulos, corpo, legendas).
3. A seção 3.4 do WAD não contém mais o texto em itálico de placeholder.
4. O guia de estilos é consistente com o que será aplicado no protótipo de alta fidelidade (Tarefa 7.2).

---

### TAREFA 7.2 — Criar o Protótipo de Alta Fidelidade no Figma

**Descrição**
Desenvolver o protótipo interativo de alta fidelidade no Figma para os 3 perfis de usuário (Coordenador, Aluno Ativo e Ex-Aluno), aplicando rigorosamente o Guia de Estilos criado na Tarefa 7.1. O protótipo deve evoluir diretamente dos wireframes de média fidelidade já existentes.

**DoR — Definition of Ready**
- [ ] Tarefa 7.1 (Guia de Estilos) concluída
- [ ] Wireframes de média fidelidade disponíveis no Figma (links já documentados no WAD 3.3.2)
- [ ] Lista de telas a cobrir definida (com base nas User Stories priorizadas: US01–US06)
- [ ] Decisão tomada sobre quantas telas cada membro ficará responsável

**DoD — Definition of Done**
- [ ] Todas as telas dos 3 perfis existentes nos wireframes de média fidelidade recriadas em alta fidelidade
- [ ] Componentes Figma (botões, cards, inputs, navbar) criados com Styles aplicando o guia de estilos
- [ ] Protótipo navegável com links entre as telas (pelo menos o fluxo principal de cada perfil)
- [ ] Link público do Figma (modo visualização) gerado e funcionando
- [ ] Seção 3.5 do WAD preenchida com pelo menos 4 prints do protótipo e o link público
- [ ] Texto descritivo adicionado à seção 3.5 (removendo o placeholder em itálico)

**Critérios de Aceite**
1. O protótipo cobre no mínimo as telas: Login, Dashboard do Coordenador, Perfil de Aluno, Cadastro de Aluno, Dashboard do Aluno Ativo, Perfil do Ex-Aluno.
2. O guia de estilos é aplicado de forma consistente em todas as telas (mesmas cores, fontes e espaçamentos).
3. O link público do Figma permite visualização sem necessidade de login.
4. É possível navegar pelo protótipo no fluxo: Login → Dashboard → Perfil do Aluno para o perfil Coordenador.
5. A seção 3.5 do WAD não contém mais o texto em itálico de placeholder.

---

## ARTEFATO 8 — Primeira WebAPI Funcional (Backend Node.js/TypeScript)

> **Estado atual:** O servidor já sobe (`npm run dev`), health check `/health` está OK, e o CRUD básico de Aluno existe (`/alunos`). Mas faltam as regras de negócio, os demais CRUDs e a garantia de que o projeto roda em todas as máquinas.

---

### TAREFA 8.1 — Completar CRUD de Aluno com regras de negócio (RF001 + RN01/RN02)

**Descrição**
O CRUD de Aluno existe, mas sem as regras de negócio obrigatórias. Implementar: validação de CPF único ao cadastrar (RN01 → retornar 409 Conflict), exclusão lógica ao deletar (RN02 → setar `ativo = false` em vez de apagar o registro), e filtro padrão para listar apenas alunos ativos. Garantir que os erros retornem no formato padrão `{ message: "..." }`.

**DoR — Definition of Ready**
- [ ] Tabela `aluno` no Supabase criada (migration.sql executado)
- [ ] Estrutura Controller-Service-Repository-Model implementada (arquivos em `src/`)
- [ ] Conexão com o banco funcionando (`src/db/pool.ts` com DATABASE_URL no `.env`)
- [ ] `AppError` e `errorHandler` implementados

**DoD — Definition of Done**
- [ ] `POST /alunos` com CPF já existente retorna `409 Conflict` com mensagem descritiva
- [ ] `DELETE /alunos/:id` seta `ativo = false` no banco, sem apagar a linha
- [ ] `GET /alunos` retorna apenas registros com `ativo = true` por padrão
- [ ] `GET /alunos/:id` retorna 404 se o aluno não for encontrado
- [ ] Todos os endpoints testados manualmente no Postman ou Insomnia e funcionando
- [ ] Nenhum `try/catch` duplicado no controller (usar `asyncHandler`)

**Critérios de Aceite**
1. `POST /alunos` com CPF duplicado retorna `HTTP 409` com body `{ "message": "CPF já cadastrado" }`.
2. `DELETE /alunos/:id` retorna `HTTP 200` e ao buscar o aluno novamente ele não aparece no `GET /alunos` (mas ainda existe no banco com `ativo = false`).
3. `GET /alunos/:id` com ID inexistente retorna `HTTP 404` com body `{ "message": "Aluno não encontrado" }`.
4. `PUT /alunos/:id` atualiza apenas os campos enviados no body.

---

### TAREFA 8.2 — Implementar CRUD de Programa (suporte a RF002, RF003, RF009)

**Descrição**
Criar a estrutura completa Controller-Service-Repository para a entidade `programa`. Programa é a entidade central que conecta alunos a atividades, frequências e indicadores. Implementar os 5 endpoints REST para /programas com validação de data (fim deve ser >= início).

**DoR — Definition of Ready**
- [ ] Tabela `programa` criada no Supabase (migration.sql)
- [ ] Padrão arquitetural definido e funcionando pelo CRUD de Aluno (Tarefa 8.1)
- [ ] Model `Programa` criado em `src/models/`

**DoD — Definition of Done**
- [ ] Arquivos criados: `src/models/programa.ts`, `src/repositories/programaRepository.ts`, `src/services/programaService.ts`, `src/controllers/programaController.ts`, `src/routes/programaRoutes.ts`
- [ ] Rota registrada em `src/app.ts` (`app.use('/programas', programaRoutes)`)
- [ ] `POST /programas` valida que `fim >= inicio` (retornar 400 se inválido)
- [ ] Todos os 5 endpoints testados manualmente

**Critérios de Aceite**
1. `GET /programas` retorna lista de programas com status `200`.
2. `POST /programas` com `fim` anterior ao `inicio` retorna `HTTP 400` com mensagem de erro descritiva.
3. `DELETE /programas/:id` com ID inexistente retorna `HTTP 404`.
4. Os dados persistem no Supabase após o `POST`.

---

### TAREFA 8.3 — Implementar CRUD de Mentor (RF011 + RN13)

**Descrição**
Criar Controller-Service-Repository para `mentor`. A inativação de um mentor deve ser lógica (RN13): o campo `disponibilidade` é setado para `false`, preservando todo o histórico de mentorias vinculadas. Mentores inativos não devem aparecer na listagem padrão nem estar disponíveis para vinculação em novas mentorias.

**DoR — Definition of Ready**
- [ ] Tabelas `usuario` e `mentor` criadas no Supabase
- [ ] Padrão arquitetural definido pelos CRUDs anteriores
- [ ] Entendimento das regras RN13 (inativação lógica) e RN12 (mentor deve estar ativo para vinculação)

**DoD — Definition of Done**
- [ ] Arquivos criados: `src/models/mentor.ts`, `src/repositories/mentorRepository.ts`, `src/services/mentorService.ts`, `src/controllers/mentorController.ts`, `src/routes/mentorRoutes.ts`
- [ ] `DELETE /mentores/:id` seta `disponibilidade = false` (não apaga o registro)
- [ ] `GET /mentores` retorna apenas mentores com `disponibilidade = true`
- [ ] Rota registrada no `app.ts`
- [ ] Endpoints testados manualmente

**Critérios de Aceite**
1. `DELETE /mentores/:id` retorna `HTTP 200` e o mentor não aparece mais no `GET /mentores`, mas ainda existe no banco.
2. `POST /mentores` requer os campos obrigatórios (nome via `usuario`, especialidade, tipo_vinculo).
3. `GET /mentores/:id` de um mentor inativo retorna `HTTP 404` ou inclui o campo `disponibilidade: false` claramente.

---

### TAREFA 8.4 — Implementar endpoints de Evento e Mentoria (RF002/RF012 + RN12)

**Descrição**
Criar os endpoints para `/eventos` (CRUD completo) e `/mentorias` (CRUD completo com validação de vínculo). A criação de uma mentoria deve validar que o mentor existe e está ativo (`disponibilidade = true`) e que o aluno existe e está ativo (`ativo = true`), conforme RN12. Violações retornam 400 ou 404 conforme o caso.

**DoR — Definition of Ready**
- [ ] CRUDs de Aluno (Tarefa 8.1) e Mentor (Tarefa 8.3) implementados e testados
- [ ] Tabelas `evento`, `mentoria`, `participa`, `recebe` criadas no Supabase
- [ ] RN12 entendida: mentoria precisa de aluno ativo + mentor ativo

**DoD — Definition of Done**
- [ ] CRUD completo de `/eventos` funcionando (5 endpoints)
- [ ] CRUD completo de `/mentorias` funcionando
- [ ] `POST /mentorias` valida mentor ativo — retorna `400` se inativo
- [ ] `POST /mentorias` valida aluno existente — retorna `404` se não encontrado
- [ ] Tabela `recebe` (N:N mentoria-aluno) atualizada ao criar uma mentoria
- [ ] Rotas registradas no `app.ts`
- [ ] Todos os cenários testados no Postman

**Critérios de Aceite**
1. `POST /mentorias` com `id_mentor` de mentor inativo retorna `HTTP 400` com mensagem `"Mentor inativo ou não encontrado"`.
2. `POST /mentorias` com `id_aluno` inexistente retorna `HTTP 404`.
3. `GET /mentorias` retorna lista com informações do mentor e do aluno vinculados (JOIN ou campos mapeados).
4. `POST /eventos` persiste o evento no banco com status `201 Created`.

---

### TAREFA 8.5 — Configurar o projeto para rodar em todas as máquinas

**Descrição**
Garantir que qualquer membro da equipe possa clonar o repositório e colocar o servidor no ar sem ajuda. Isso envolve atualizar o `README.md` com passo a passo de instalação, verificar o `.env.example`, e garantir que o `npm install` + `npm run dev` funciona do zero em qualquer máquina do grupo.

**DoR — Definition of Ready**
- [ ] Projeto funcionando localmente em pelo menos 1 máquina
- [ ] `.env.example` com todas as variáveis necessárias (DATABASE_URL, PORT)
- [ ] `package.json` com todos os scripts corretos (dev, build, test)

**DoD — Definition of Done**
- [ ] `README.md` atualizado com seções: Pré-requisitos, Instalação, Configuração do `.env`, Comandos disponíveis
- [ ] `.env.example` revisado e completo
- [ ] Pelo menos **2 membros do grupo** rodaram o projeto seguindo apenas o README (zero ajuda extra)
- [ ] `GET /health` retornando `{ status: 'ok', project: 'Pulse Mais G01' }` nas máquinas testadas

**Critérios de Aceite**
1. O README descreve todos os pré-requisitos (Node.js versão, npm, Git).
2. Seguindo apenas o README, `npm run dev` sobe o servidor sem erros.
3. O `.env.example` contém todas as variáveis com placeholders claros (sem senhas reais).
4. Pelo menos 2 membros confirmam que o processo funcionou do zero.

---

## ARTEFATO 9 — Documentação Técnica (WAD)

> **Estado atual:** Seções 3.2.1, 3.2.7, 3.6.4, 3.7, 3.9 e 4.1 estão vazias (placeholder). A seção 3.1.4 tem apenas 1 linha (RF001). A seção 3.2.4 tem 3 diagramas de sequência. A seção 3.2.3 tem o diagrama de classes em Mermaid.

---

### TAREFA 9.1 — Documentar Arquitetura em Camadas e Padrões de Projeto (WAD 3.2.1 e 3.2.7)

**Descrição**
Preencher a seção 3.2.1 com o diagrama da arquitetura em camadas (Client → Controller → Service → Repository → Database), mostrando as responsabilidades de cada camada e o fluxo de dados. Preencher a seção 3.2.7 documentando os design patterns aplicados no código (Repository Pattern, Factory/asyncHandler, AppError hierarchy) com justificativa baseada em necessidade real do projeto.

**DoR — Definition of Ready**
- [ ] Código-fonte do back-end implementado (estrutura de pastas `src/` consolidada)
- [ ] Acesso ao Figma ou ferramenta de diagramação (draw.io, Mermaid) para criar o diagrama
- [ ] Entendimento dos padrões aplicados: Repository, asyncHandler wrapper, AppError

**DoD — Definition of Done**
- [ ] Diagrama de arquitetura inserido na seção 3.2.1 (imagem ou Mermaid) com texto descritivo
- [ ] Seção 3.2.7 preenchida com ao menos 3 patterns documentados (nome, descrição, onde aplicado no projeto, justificativa)
- [ ] Pelo menos 1 princípio SOLID citado com exemplo concreto do código
- [ ] Nenhum placeholder em itálico restante nessas seções

**Critérios de Aceite**
1. O diagrama da seção 3.2.1 mostra claramente as 4 camadas com nomes de arquivos reais do projeto como exemplos.
2. A seção 3.2.7 documenta: Repository Pattern (por quê isolar SQL no repository?), asyncHandler (como elimina try/catch duplicado?), e AppError (como centraliza erros?).
3. Pelo menos 1 princípio SOLID é citado com exemplo do código (ex: Single Responsibility no Controller vs Service).
4. O texto é descritivo e técnico, não apenas listas de bullets.

---

### TAREFA 9.2 — Complementar Diagramas de Sequência (WAD 3.2.4)

**Descrição**
O WAD tem 3 diagramas de sequência prontos (cadastro de aluno, importação de planilha, filtragem). Adicionar ao menos 2 novos diagramas para fluxos implementados no Artefato 8, usando o mesmo padrão Mermaid já existente. Cada diagrama deve ter fluxo principal (sucesso) e ao menos um fluxo alternativo (erro).

**DoR — Definition of Ready**
- [ ] Endpoints do Artefato 8 implementados (saber exatamente o que cada rota faz)
- [ ] Diagramas existentes na seção 3.2.4 estudados como referência de formato
- [ ] Definição de quais 2 fluxos documentar (sugestão: Cadastro de Mentor + Registro de Mentoria)

**DoD — Definition of Done**
- [ ] Ao menos 2 novos diagramas Mermaid adicionados à seção 3.2.4
- [ ] Cada diagrama com bloco de fluxo principal (verde) e ao menos 1 fluxo alternativo (azul)
- [ ] Diagramas validados no GitHub (renderizam corretamente no repositório)
- [ ] Texto introdutório de cada diagrama identifica qual RF e RN está sendo representado

**Critérios de Aceite**
1. Os novos diagramas renderizam corretamente no GitHub (Mermaid válido).
2. Cada diagrama mostra o caminho: `Actor → Controller → Service → Repository → Banco PostgreSQL`.
3. Os fluxos alternativos cobrem os principais erros da RN (ex: mentor inativo → 400, aluno não encontrado → 404).
4. O estilo (cores dos blocos, `autonumber`, `activate/deactivate`) é consistente com os diagramas já existentes.

---

### TAREFA 9.3 — Documentar WebAPI e Endpoints (WAD 3.7)

**Descrição**
Preencher a seção 3.7 do WAD com a documentação completa de todos os endpoints implementados no Artefato 8. Cada endpoint deve ter: path, método HTTP, headers necessários, formato do request body (JSON), exemplos de response (sucesso e erro) e todos os status codes possíveis.

**DoR — Definition of Ready**
- [ ] Todos os endpoints do Artefato 8 implementados e testados
- [ ] Decisão tomada sobre formato de documentação (tabela Markdown, HTML inline, ou link para página separada)
- [ ] Exemplos de requests/responses coletados dos testes no Postman

**DoD — Definition of Done**
- [ ] Todos os endpoints do sprint documentados na seção 3.7 (mínimo: /alunos, /programas, /mentores, /eventos, /mentorias, /health)
- [ ] Cada endpoint com: método, path, body example, response 200/201, responses de erro (400/404/409/500)
- [ ] Seção 3.7 sem o texto placeholder em itálico

**Critérios de Aceite**
1. Cada endpoint documentado tem pelo menos 1 exemplo de request body em JSON e 1 exemplo de response em JSON.
2. Os status codes de erro (400, 404, 409) estão documentados com a mensagem de erro exata retornada pela API.
3. O endpoint `DELETE` explica o comportamento de exclusão lógica (aluno/mentor) vs exclusão real (evento).
4. A documentação é suficiente para que um desenvolvedor externo consuma a API sem consultar o código.

---

### TAREFA 9.4 — Preencher SQL Queries com Lógica Proposicional (WAD 3.6.4)

**Descrição**
Documentar na seção 3.6.4 as consultas SQL compostas reais do repositório, seguindo o template já definido no WAD: expressão SQL, proposições lógicas, expressão lógica formal (LaTeX) e tabela verdade. Usar queries reais dos arquivos `src/repositories/`.

**DoR — Definition of Ready**
- [ ] Repositórios com queries SQL implementados (Tarefa 8.1 a 8.4 concluídas)
- [ ] Template da seção 3.6.4 entendido (está no WAD com exemplo de fornecedores)
- [ ] Ferramentas de LaTeX em Markdown entendidas (expressões entre `$` e `$$`)

**DoD — Definition of Done**
- [ ] Ao menos 3 queries documentadas seguindo o template completo
- [ ] Cada query extraída diretamente do código dos repositórios (não inventada)
- [ ] Proposições lógicas nomeadas ($A$, $B$, $C$...) com descrição clara
- [ ] Tabela verdade preenchida corretamente para cada expressão

**Critérios de Aceite**
1. As 3 queries documentadas são retiradas diretamente do código dos repositórios (ex: busca de aluno ativo por CPF, listagem de mentorias por aluno).
2. Cada query tem proposições lógicas nomeadas, expressão formal e tabela verdade.
3. A notação LaTeX renderiza corretamente no GitHub (expressões entre `$`).
4. A tabela verdade está correta para a expressão documentada.

---

### TAREFA 9.5 — Atualizar Matriz de Rastreabilidade RF→RN→Endpoint (WAD 3.1.4 e 3.9)

**Descrição**
Preencher as duas matrizes de rastreabilidade do WAD. A **seção 3.1.4** mapeia RF → RNs associadas → Endpoint → Método para cada funcionalidade implementada. A **seção 3.9 (RTM)** consolida a rastreabilidade completa: Persona → RF → RN → Endpoint → Tela → Teste → Evidência.

**DoR — Definition of Ready**
- [ ] Todos os endpoints do Artefato 8 implementados
- [ ] Lista de RFs e RNs já documentados nas seções 3.1.1 e 3.1.2 revisada
- [ ] Telas do protótipo (Artefato 7) e User Stories mapeadas para referenciar na RTM

**DoD — Definition of Done**
- [ ] Seção 3.1.4 com uma linha para cada RF implementado no sprint (mínimo RF001, RF011, RF012)
- [ ] Seção 3.9 (RTM) com linhas para os fluxos centrais sem células vazias
- [ ] Consistência entre o que está na 3.1.4 e o que está implementado no código

**Critérios de Aceite**
1. A seção 3.1.4 tem ao menos 1 linha por RF implementado, com endpoint e método HTTP corretos.
2. A seção 3.9 (RTM) tem colunas Persona, RF, RN, Endpoint, Tela e Teste preenchidas para os fluxos centrais (cadastro aluno, cadastro mentor, registro mentoria).
3. Não há contradição entre o endpoint documentado na 3.1.4 e o código real em `src/routes/`.
4. RFs ainda não implementados estão marcados como "Planejado" (não listados na RTM como implementados).

---

### TAREFA 9.6 — Redigir Relatório de Desenvolvimento — Primeira versão (WAD 4.1)

**Descrição**
Preencher a seção 4.1 do WAD ("Primeira versão da aplicação web"), documentando de forma clara e técnica: **(a)** o que foi implementado no sprint (listagem dos endpoints e estrutura arquitetural), **(b)** o que não foi concluído e por quê, **(c)** dificuldades técnicas enfrentadas e próximos passos. Incluir prints de tela das rotas funcionando (Postman/Insomnia ou navegador).

**DoR — Definition of Ready**
- [ ] Artefato 8 concluído (endpoints implementados e testados)
- [ ] Prints de tela das rotas funcionando coletados e salvos
- [ ] Equipe alinhada sobre o que ficou pendente para o próximo sprint

**DoD — Definition of Done**
- [ ] Seção 4.1 preenchida com os 3 pontos obrigatórios (a, b, c)
- [ ] Ao menos 2 prints de tela de rotas funcionando inseridos no WAD
- [ ] Texto descritivo e técnico, sem o placeholder em itálico
- [ ] Pendências listadas com clareza para orientar a sprint seguinte

**Critérios de Aceite**
1. Os 3 pontos obrigatórios (implementado, não concluído, dificuldades/próximos passos) estão presentes e preenchidos.
2. Ao menos 2 prints de tela mostram endpoints do Artefato 8 funcionando (ex: Postman com `POST /alunos` retornando 201 e `GET /alunos` retornando 200).
3. As pendências listadas em (b) são específicas (ex: "Endpoints de importação CSV — RF006 — não implementados neste sprint") e não genéricas.
4. O texto está em português formal e descreve o estado real do sistema, sem exagerar conquistas nem omitir problemas.

---

## Resumo Geral

| # | Tarefa | Artefato | Área |
|---|--------|----------|------|
| 7.1 | Criar Guia de Estilos | 7 | Design/WAD |
| 7.2 | Criar Protótipo de Alta Fidelidade | 7 | Design/Figma |
| 8.1 | Completar CRUD de Aluno (RF001 + RN01/RN02) | 8 | Backend |
| 8.2 | Implementar CRUD de Programa | 8 | Backend |
| 8.3 | Implementar CRUD de Mentor (RF011 + RN13) | 8 | Backend |
| 8.4 | Implementar endpoints de Evento e Mentoria (RF012 + RN12) | 8 | Backend |
| 8.5 | Configurar projeto para rodar em todas as máquinas | 8 | Backend/DevOps |
| 9.1 | Documentar Arquitetura e Padrões de Projeto (WAD 3.2.1 e 3.2.7) | 9 | Documentação |
| 9.2 | Complementar Diagramas de Sequência (WAD 3.2.4) | 9 | Documentação |
| 9.3 | Documentar WebAPI e Endpoints (WAD 3.7) | 9 | Documentação |
| 9.4 | SQL Queries com Lógica Proposicional (WAD 3.6.4) | 9 | Documentação |
| 9.5 | Atualizar Matrizes de Rastreabilidade (WAD 3.1.4 e 3.9) | 9 | Documentação |
| 9.6 | Redigir Relatório de Desenvolvimento (WAD 4.1) | 9 | Documentação |
