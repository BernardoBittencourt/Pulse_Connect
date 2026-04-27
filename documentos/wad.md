<img src="../assets/logointeli.png">


# WAD - Web Application Document - Módulo 2 - Inteli

**_Os trechos em itálico servem apenas como guia para o preenchimento da seção. Por esse motivo, não devem fazer parte da documentação final_**

## Nome do Grupo

#### Nomes dos integrantes do grupo



## Sumário

[1. Introdução](#c1)

[2. Visão Geral da Aplicação Web](#c2)

[3. Projeto Técnico da Aplicação Web](#c3)

[4. Desenvolvimento da Aplicação Web](#c4)

[5. Testes da Aplicação Web](#c5)

[6. Estudo de Mercado e Plano de Marketing](#c6)

[7. Conclusões e trabalhos futuros](#c7)

[8. Referências](c#8)

[Anexos](#c9)

<br>


# <a name="c1"></a>1. Introdução (sprints 1 a 5)

*Preencha com até 300 palavras – sem necessidade de fonte*

*Contextualize aqui a problemática trazida pelo parceiro de projeto.*

*Descreva brevemente a solução desenvolvida para o parceiro de negócios. Descreva os aspectos essenciais para a criação de valor do produto, com o objetivo de ajudar a entender melhor a realidade do cliente e entregar uma solução que está alinhado com o que ele espera.*

*Observe a seção 2 e verifique que ali é possível trazer mais detalhes, portanto seja objetivo aqui. Atualize esta descrição até a entrega final, conforme desenvolvimento.*

# <a name="c2"></a>2. Visão Geral da Aplicação Web (sprint 1)

## 2.1. Escopo do Projeto (sprints 1 e 4)

### 2.1.1. Modelo de 5 Forças de Porter (sprint 1)

*Preencha com até 400 palavras*

*Posicione aqui o modelo de 5 Forças de Porter para sustentar o contexto da indústria.*

### 2.1.2. Análise SWOT da Instituição Parceira (sprint 1)

*Preencha com até 100 palavras – sem necessidade de fonte*

*Apresente uma visão geral da situação do parceiro com base na matriz SWOT (forças, fraquezas, oportunidades e ameaças). Foque na relação com os concorrentes e o posicionamento da instituição.*

### 2.1.3. Solução (sprints 1 a 5)

*Explique detalhadamente os seguintes aspectos (até 60 palavras por item):*
1. Problema a ser resolvido
2. Dados disponíveis (mencionar fonte e conteúdo; se não houver, indicar “não se aplica”)
3. Solução proposta
4. Forma de utilização da solução
5. Benefícios esperados
6. Critério de sucesso e como será avaliado

### 2.1.4. Value Proposition Canvas (sprint 1): 
*Sem limite de palavras – usar template do curso*

*Elaborar o Value Proposition Canvas com base na proposta de solução definida.*

### 2.1.5. Matriz de Riscos do Projeto (sprint 1)

Figura: Ameaças – Matriz de Risco

<img src="../assets/matrizAmeaças.png">

Fonte: Grupo 1, Inteli 2025

**1. Vulnerabilidade de dados sensíveis.**

Trata-se de um risco de natureza tecnológica. Sua probabilidade de ocorrência foi estimada em 90%, uma vez que o escopo do projeto exclui explicitamente o desenvolvimento de sistemas de autenticação robustos (sign in/log in). O impacto foi classificado como alto porque a plataforma armazenará prontuários de saúde mental e dados pessoais protegidos pela LGPD, cuja exposição comprometeria a segurança dos jovens e a reputação da ONG. A combinação desses fatores resulta em uma classificação geral alta. O projeto lida com relatos de vulnerabilidade psicossocial que exigem sigilo rigoroso. Como plano de ação, a equipe deve implementar rotas protegidas por permissões acadêmicas, utilizar dados anonimizados em ambiente de teste e rotular a plataforma como ferramenta de aprendizado até que passe por auditoria de segurança.

**2.Limitações de escalabilidade e performance do SQLite.**

Trata-se de um risco de natureza tecnológica. Sua probabilidade de ocorrência foi estimada em 10%, pois o volume atual de 180 jovens formados é plenamente suportado pela stack definida de Node.js e SQLite para um MVP. O impacto foi classificado como médio porque uma eventual lentidão afetaria a experiência de uso da equipe interna ao consultar dashboards complexos. A classificação final é baixa. O risco reside em um crescimento súbito de acessos simultâneos por alunos e equipe. Como plano de ação, a equipe deve otimizar queries no back-end, monitorar o desempenho durante as sprints e contar com a validação técnica do corpo docente do Inteli.

**3.Perda de integridade na migração de dados** 

Trata-se de um risco de natureza estratégica. Sua probabilidade de ocorrência foi estimada em 70%, visto que as informações estão severamente fragmentadas em múltiplas planilhas isoladas e o projeto não contempla uma migração automática complexa. O impacto foi classificado como alto pois dados inconsistentes invalidariam a proposta de criar uma "Single source of truth" (SSOT). Isso resulta em uma classificação geral alta. A dependência de dados históricos dispersos aumenta a chance de erros no preenchimento do novo banco. Como plano de ação, deve-se realizar o mapeamento e limpeza prévia das planilhas junto à coordenação da Pulse Mais antes de qualquer importação manual.

**4.Falta de autonomia na gestão evolutiva dos dados.**

Trata-se de um risco de natureza estratégica. Sua probabilidade de ocorrência foi estimada em 30%, uma vez que a autonomia para criar novos campos foi listada como um requisito essencial, mas pode ser limitada pela rigidez da arquitetura de software desenvolvida. O impacto foi classificado como médio, pois a incapacidade de adaptar o sistema a novos projetos tornaria a ferramenta obsoleta rapidamente. A classificação final é média. O sistema precisa acompanhar a evolução dos programas da ONG para permanecer útil. Como plano de ação, a equipe deve garantir que a flexibilidade na criação de campos seja testada e validada já na entrega do MVP.

**5.Inconsistência na geração de indicadores de impacto.**

Trata-se de um risco de natureza pedagógica e institucional. Sua probabilidade de ocorrência foi estimada em 50%, pois a precisão dos dashboards depende inteiramente da alimentação manual correta de métricas de empregabilidade e renda. O impacto foi classificado como alto, pois indicadores irreais induziriam os gestores a tomadas de decisão equivocadas sobre o impacto social da ONG. A classificação geral é alta. Dashboards mal estruturados falham em demonstrar o valor real do método de formação próprio da Pulse Mais. Como plano de ação, a equipe deve validar os KPIs com o Diretor Executivo e realizar testes de consistência cruzada entre os dados alimentados e os gráficos gerados.

**6.Abandono do registro manual no Prontuário Digital** 

Trata-se de um risco de natureza institucional. Sua probabilidade de ocorrência foi estimada em 50%, devido à ausência de integração com APIs externas como o WhatsApp, onde a maior parte da comunicação ocorre hoje. O impacto foi classificado como médio, gerando perda de histórico qualitativo e memória institucional sobre o atendimento aos jovens. A classificação é média. A equipe pode preferir a agilidade das mensagens instantâneas em vez de registrar atendimentos na plataforma. Como plano de ação, será necessário oferecer treinamento básico para a equipe operacional e simplificar a interface de registro para reduzir o esforço de input manual.

**7.Interface pouco intuitiva para a equipe interna** 

Trata-se de um risco de experiência do usuário (UX/UI). Sua probabilidade de ocorrência foi estimada em 50%, pois substituir processos de planilhas consolidadas por um novo software exige uma mudança de hábito significativa. O impacto foi classificado como alto, pois se a ferramenta for complexa, os gestores resistirão à transição tecnológica, mantendo a fragmentação. A classificação geral é alta. A usabilidade é o fator determinante para que o sistema se torne o centro da gestão. Como plano de ação, a equipe deve realizar sessões de feedback constantes com os usuários primários e iterar protótipos de alta fidelidade antes da implementação final.

**8.Baixa adesão dos alunos ao portal**

Trata-se de um risco de engajamento. Sua probabilidade de ocorrência foi estimada em 30%, dependendo do valor percebido pelo jovem ao acessar o sistema para atualizar seu perfil. O impacto foi classificado como médio, pois a falta de atualizações pelos alunos geraria defasagem nos dados de empregabilidade e renda em longo prazo. A classificação final é média. O engajamento é vital para manter o banco de dados dinâmico e útil para o relacionamento institucional. Como plano de ação, deve-se desenvolver uma interface simplificada e realizar testes de usabilidade com a própria rede de talentos da instituição.

Figura: Oportunidades – Matriz de Risco

<img src="../assets/matrizOportunidades.png">

Fonte: Grupo 1, Inteli 2025

**1.Centralização Total da Jornada (SSOT).**

Trata-se de uma oportunidade tecnológica e estratégica. Sua probabilidade de ocorrência foi estimada em 90%, pois este é o núcleo do projeto e o principal entregável acordado para o MVP. O impacto foi classificado como muito alto, pois estabelece uma base de dados unificada que elimina a dependência da memória individual e de planilhas dispersas. A classificação geral é muito alta (Zona Verde). A centralização permite o acompanhamento integral do ciclo de vida do aluno, do ingresso à empregabilidade. Como plano de ação, a equipe deve focar na robustez da arquitetura do banco de dados SQLite e garantir a integração de todos os módulos na interface unificada.

**2.Criação de base para futuras integrações.** 

Trata-se de uma oportunidade tecnológica. Sua probabilidade de ocorrência foi estimada em 30%, pois depende de novos ciclos de investimento pós-projeto acadêmico para implementar WebAPIs externas. O impacto foi classificado como moderado, ao garantir que o sistema nasça com uma arquitetura sólida em Node.js preparada para evoluções. A classificação final é moderada (Zona Amarela). Embora fora do escopo atual, a estrutura permite escalabilidade futura para o WhatsApp. Como plano de ação, a equipe deve documentar rigorosamente o back-end para facilitar futuras manutenções e integrações por outros desenvolvedores.

**3.Redução do erro humano via automação de formulários.**

Trata-se de uma oportunidade tecnológica. Sua probabilidade de ocorrência foi estimada em 90%, pois a transição de planilhas manuais para um sistema com input estruturado e automação de formulários é um requisito direto. O impacto foi classificado como alto, liberando a equipe de tarefas burocráticas e eliminando falhas de preenchimento que hoje ocorrem em "planilhões" manuais. A classificação é alta (Zona Verde). A automação garante que as respostas dos alunos atualizem a base automaticamente. Como plano de ação, a equipe deve focar no desenvolvimento do módulo de automação de formulários e na migração inicial segura dos dados.

**4.Autonomia da equipe na gestão de dados.**

Trata-se de uma oportunidade operacional. Sua probabilidade de ocorrência foi estimada em 70%, pois a funcionalidade de criação de novos campos é tratada como essencial para a operação. O impacto foi classificado como moderado, gerando flexibilidade para a ONG adaptar a plataforma a novos cursos e eventos sem auxílio técnico externo. A classificação é moderada (Zona Amarela). Essa autonomia reduz o custo de manutenção e aumenta a vida útil do software. Como plano de ação, a interface administrativa deve ser intuitiva o suficiente para que usuários não técnicos gerenciem a estrutura do banco.

**5.Agilidade na tomada de decisão estratégica.** 

Trata-se de uma oportunidade de gestão. Sua probabilidade de ocorrência foi estimada em 70%, dado que a substituição de coletas manuais por dashboards automatizados é uma entrega direta do sistema. O impacto foi classificado como alto, permitindo que gestores identifiquem riscos de evasão e ajam preventivamente. A classificação é alta (Zona Verde). A visualização intuitiva de KPIs transforma a gestão da ONG em um processo orientado por dados. Como plano de ação, deve-se priorizar a criação de filtros avançados e visualizações claras nos dashboards de impacto.

**6.Personalização do atendimento ao aluno.** 

Trata-se de uma oportunidade pedagógica e institucional. Sua probabilidade de ocorrência foi estimada em 50%, baseada na facilidade de acesso ao histórico completo de saúde mental e acadêmico em uma única tela. O impacto foi classificado como moderado, resultando em um suporte mais consultivo, preciso e humanizado para cada jovem. A classificação é moderada (Zona Amarela). O prontuário digital centralizado evita que o aluno precise repetir sua história a cada novo atendimento. Como plano de ação, deve-se garantir que a página do aluno exiba de forma organizada tanto os dados quantitativos quanto as anotações qualitativas.

**7.Melhoria na captação de recursos e transparência.**

Trata-se de uma oportunidade estratégica. Sua probabilidade de ocorrência foi estimada em 50%, dependendo da utilização ativa dos dados pela diretoria executiva frente a parceiros. O impacto foi classificado como alto, pois registros históricos robustos e dashboards de impacto (empregabilidade e renda) aumentam a transparência e credibilidade institucional. A classificação geral é alta (Zona Verde). Dados precisos são fundamentais para prestar contas e atrair novos doadores. Como plano de ação, a equipe deve desenvolver relatórios exportáveis que sintetizem o impacto social gerado pela Pulse Mais.

**8.Fortalecimento da rede de ex-alunos e talentos.**

Trata-se de uma oportunidade de engajamento. Sua probabilidade de ocorrência foi estimada em 30%, vinculada ao sucesso do Portal do Aluno como canal de atualização cadastral. O impacto foi classificado como alto, facilitando a identificação de "jovens multiplicadores" e a conexão com novas oportunidades de mercado. A classificação geral é alta (Zona Verde). Manter a rede ativa é um dos pilares de prosperidade e redução de desigualdades da Pulse Mais. Como plano de ação, deve-se implementar mecanismos simples de atualização de perfil e visualização de trajetória no portal.

## 2.2. Personas (sprint 1)

*Posicione aqui suas Personas em forma de texto markdown com imagens, ou como imagem de template preenchido. Atualize esta seção ao longo do módulo se necessário.*

## 2.3. User Stories (sprints 1 a 5)

*Posicione aqui a lista de User Stories levantadas para o projeto. Siga o template de User Stories e utilize a mesma referência USXX no roadmap de seu quadro Kanban. Indique todas as User Stories mapeadas, mesmo aquelas que não forem implementadas ao longo do projeto. Não se esqueça de explicar o INVEST das 5 User Stories prioritárias*

*ATUALIZE ESTA SEÇÃO SEMPRE QUE ALGUMA DEMANDA MUDAR EM SEU PROJETO*

*Template de User Story*
Identificação | USXX (troque XX por numeração ordenada das User Stories)
--- | ---
Persona | nome da Persona
User Story | "como (papel/perfil), posso (ação/meta), para (benefício/razão)"
Critério de aceite 1 | CR1: descrever cenário + testes de aceite
Critério de aceite 2 | CR2: descrever cenário + testes de aceite
Critério de aceite ... | CR...
Critérios INVEST | *(Por que é Independente? Por que é Negociável? Por que é Valorosa? Por que é Estimável? Por que é Pequena? Por que é Testável?)*

# <a name="c3"></a>3. Projeto da Aplicação Web (sprints 1 a 5)

## 3.1. Requisitos do Sistema (sprints 1 a 5)

*Esta seção formaliza o que o sistema deve fazer, sob quais regras e com quais qualidades. Atualize a cada sprint conforme os requisitos evoluem.*

### 3.1.1. Requisitos Funcionais (sprint 1, refinar até sprint 5)

*Liste os RF numerados de forma objetiva e verificável. Cada RF deve poder ser convertido em caso de teste.*

| ID    | Descrição | Prioridade | Status       |
|-------|-----------|------------|--------------|
| RF001 | ...       | Alta       | Implementado |
| RF002 | ...       | Média      | Planejado    |

### 3.1.2. Regras de Negócio (sprint 1, refinar até sprint 5)

*Numere e redija as RN de forma implementável e testável. Toda RN deve ter pelo menos um teste automatizado associado a partir da sprint 3.*

| ID   | Descrição | RF associado |
|------|-----------|--------------|
| RN01 | ...       | RF001        |
| RN02 | ...       | RF001        |

### 3.1.3. Requisitos Não Funcionais — 8 Eixos ISO/IEC 25010 (sprints 1 a 5)

*Preencha os 8 eixos. Cada eixo deve ter ao menos um RNF verificável (com métrica, limite ou critério concreto) ou justificativa explícita de ausência. Evolua do conceitual (sprint 1) ao técnico mensurável (sprint 5).*

| Eixo                     | Requisito | Métrica / Critério | Como atendido |
|--------------------------|-----------|--------------------|---------------|
| USAB — Usabilidade       | ...       | ...                | ...           |
| CONF — Confiabilidade    | ...       | ...                | ...           |
| DES — Desempenho         | ...       | p95 < X ms         | ...           |
| SUP — Suportabilidade    | ...       | ...                | ...           |
| SEG — Segurança          | ...       | ...                | ...           |
| CAP — Capacidade         | ...       | ...                | ...           |
| REST — Restrições Design | ...       | ...                | ...           |
| ORG — Organizacionais    | ...       | ...                | ...           |

### 3.1.4. Matriz RF → RN → Endpoint (sprints 3 a 5)

*Matriz de cobertura mostrando quais RN e endpoints implementam cada RF.*

| RF    | RN associadas | Endpoint    | Método |
|-------|---------------|-------------|--------|
| RF001 | RN01, RN02    | `/usuarios` | POST   |

## 3.2. Arquitetura (sprints 1 a 5)

### 3.2.1. Diagrama de Arquitetura (sprints 3 e 4)

*Posicione aqui o diagrama de arquitetura da solução, indicando as camadas principais (Controller, Service, Repository, Model) e suas responsabilidades. Atualize sempre que necessário.*

### 3.2.2. Diagrama de Casos de Uso (sprint 1)

*Apresente o diagrama de casos de uso com atores (boneco), casos (elipse) e as relações `<<include>>` / `<<extend>>` com semântica correta. Consulte a notação de referência em `in02/suporte/use-case_3.0_v1.0.pdf`.*

### 3.2.3. Diagrama de Classes do Domínio (sprint 2)

*Diagrama UML de classes com entidades, atributos, relacionamentos e responsabilidades. Diferencie **associação**, **agregação** (losango vazio), **composição** (losango cheio) e **herança** (triângulo vazio). Multiplicidade explícita em toda associação.*

### 3.2.4. Diagrama de Sequência UML (sprint 3)

*Ao menos um fluxo prioritário, mostrando a interação entre as camadas Controller → Service → Repository → Banco. Linhas de vida verticais, ativação correta, mensagens síncronas e assíncronas diferenciadas, retornos tracejados.*

### 3.2.5. Diagrama de Atividades ou Estados (sprint 3)

*Ao menos um fluxo relevante em UML ou BPMN. Use a notação da ferramenta escolhida de forma consistente (sem misturar convenções).*

### 3.2.6. Diagrama de Implantação (sprints 4 e 5)

*Diagrama UML de deployment mostrando nós físicos, artefatos e canais de comunicação. Representa a visão Engineering + Technology do RM-ODP.*

### 3.2.7. Padrões de Projeto Aplicados (sprints 3 a 5)

*Documente os design patterns utilizados (Repository, Strategy, Factory, DTO etc.) e quais princípios SOLID se aplicam. Justifique a adoção de cada padrão com base em uma necessidade real do projeto.*

## 3.3. Wireframes (sprint 2)

*Posicione aqui as imagens do wireframe construído para sua solução e, opcionalmente, o link para acesso (mantenha o link sempre público para visualização)*

## 3.4. Guia de estilos (sprint 3)

*Descreva aqui orientações gerais para o leitor sobre como utilizar os componentes do guia de estilos de sua solução*

### 3.4.1 Cores

*Apresente aqui a paleta de cores, com seus códigos de aplicação e suas respectivas funções*

### 3.4.2 Tipografia

*Apresente aqui a tipografia da solução, com famílias de fontes e suas respectivas funções*

### 3.4.3 Iconografia e imagens 

*(esta subseção é opcional, caso não existam ícones e imagens, apague esta subseção)*

*posicione aqui imagens e textos contendo exemplos padronizados de ícones e imagens, com seus respectivos atributos de aplicação, utilizadas na solução*

## 3.5 Protótipo de alta fidelidade (sprint 3)

*posicione aqui algumas imagens demonstrativas de seu protótipo de alta fidelidade e o link para acesso ao protótipo completo (mantenha o link sempre público para visualização)*

## 3.6. Modelagem do banco de dados (sprints 2 e 4)

### 3.6.1. Modelo Entidade-Relacionamento (ER) (sprint 2)

*Apresente o modelo ER conceitual com entidades, atributos e relacionamentos. Use notação consistente (Chen ou Crow's Foot — não misture).*

### 3.6.2. Diagrama Entidade-Relacionamento (DER) (sprint 2)

*Posicione aqui o DER com cardinalidades explícitas em ambos os lados de cada relação e identificação de PK/FK. O DER deve ser coerente com o diagrama de classes (3.2.3).*

### 3.6.3. Modelo Relacional e Modelo Físico (sprints 2 e 4)

*Posicione aqui os diagramas de modelos relacionais do banco de dados, apresentando todos os esquemas de tabelas e suas relações. Inclua as migrations DDL numeradas e reproduzíveis (`CREATE TABLE`, `CREATE INDEX`, constraints `NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK`). Utilize texto para complementar suas explicações quando necessário.*

### 3.6.4. Consultas SQL e lógica proposicional (sprint 2)

*posicione aqui uma lista de consultas SQL compostas, realizadas pelo back-end da aplicação web, com sua respectiva lógica proposicional, descrita conforme template abaixo. Lembre-se que para usar LaTeX em markdown, basta você colocar as expressões entre $ ou $$*

*Template de SQL + lógica proposicional*
#1 | ---
--- | ---
**Expressão SQL** | SELECT * FROM suppliers WHERE (state = 'California' AND supplier_id <> 900) OR (supplier_id = 100); 
**Proposições lógicas** | $A$: O estado é 'California' (state = 'California') <br> $B$: O ID do fornecedor não é 900 (supplier_id ≠ 900) <br> $C$: O ID do fornecedor é 100 (supplier_id = 100)
**Expressão lógica proposicional** | $(A \land B) \lor C$
**Tabela Verdade** | <table> <thead> <tr> <th>$A$</th> <th>$B$</th> <th>$C$</th> <th>$(A \land B)$</th> <th>$(A \land B) \lor C$</th> </tr> </thead> <tbody> <tr> <td>F</td> <td>F</td> <td>F</td> <td>F</td> <td>F</td> </tr> <tr> <td>F</td> <td>F</td> <td>V</td> <td>F</td> <td>V</td> </tr> <tr> <td>F</td> <td>V</td> <td>F</td> <td>F</td> <td>F</td> </tr> <tr> <td>F</td> <td>V</td> <td>V</td> <td>F</td> <td>V</td> </tr> <tr> <td>V</td> <td>F</td> <td>F</td> <td>F</td> <td>F</td> </tr> <tr> <td>V</td> <td>F</td> <td>V</td> <td>F</td> <td>V</td> </tr> <tr> <td>V</td> <td>V</td> <td>F</td> <td>V</td> <td>V</td> </tr> <tr> <td>V</td> <td>V</td> <td>V</td> <td>V</td> <td>V</td> </tr> </tbody> </table>

*Dica: edite a tabela verdade fora do markdown, para ter melhor controle*

## 3.7. WebAPI e endpoints (sprints 3 e 4)

*Utilize um link para outra página de documentação contendo a descrição completa de cada endpoint. Ou descreva aqui cada endpoint criado para seu sistema.* 

*Cada endpoint deve conter endereço, método (GET, POST, PUT, PATCH, DELETE), header, body, formatos de response e os status codes possíveis (200, 201, 204, 400, 401, 403, 404, 409, 422, 500).*

## 3.8. Autenticação, Autorização e Resiliência (sprint 5)

### 3.8.1. Autenticação

*Descreva o fluxo de autenticação implementado: persistência de senha com hash bcrypt/argon2 (parâmetros de custo explícitos e justificados), validação de credenciais e criação de sessão. Senhas em texto plano no banco não são aceitas.*

### 3.8.2. Controle de sessão

*Descreva o controle de sessão baseado em `session id` persistido em tabela própria, com expiração. Se optar por JWT, justifique a escolha explicando os trade-offs (stateless, não revogável, payload exposto).*

### 3.8.3. Autorização

*Descreva as regras de autorização por rota e por operação, baseadas no perfil do usuário autenticado. A verificação deve ocorrer no backend — o frontend nunca é fonte de verdade para autorização.*

### 3.8.4. Estratégias de Resiliência

*Descreva as estratégias aplicadas no tratamento de falhas de rede: timeout, retry com backoff exponencial, circuit breaker e idempotência em operações críticas (`PUT`, `DELETE`, operações de pagamento etc.).*

## 3.9. Matriz de Rastreabilidade (RTM) (sprints 3 a 5)

*A RTM consolida a rastreabilidade completa do sistema. Um elo quebrado invalida toda a cadeia — mantenha-a atualizada a cada sprint. A partir da sprint 3 não deve haver lacunas nos fluxos centrais.*

| Persona | RF    | RN   | Endpoint    | Tela     | Teste | Evidência        |
|---------|-------|------|-------------|----------|-------|------------------|
| ...     | RF001 | RN01 | `/usuarios` | Cadastro | CT02  | print, log, relatório de cobertura |

# <a name="c4"></a>4. Desenvolvimento da Aplicação Web

## 4.1. Primeira versão da aplicação web (sprint 3)

*Descreva e ilustre aqui o desenvolvimento da primeira versão do sistema web. Utilize prints de tela para ilustrar. Indique obrigatoriamente: (a) o que foi implementado, (b) o que não foi concluído, (c) dificuldades técnicas enfrentadas e próximos passos.*

## 4.2. Segunda versão da aplicação web (sprint 4)

*Descreva e ilustre aqui o desenvolvimento da segunda versão do sistema web, com foco no que foi consolidado entre a primeira versão funcional e o sistema operacional integrado. Utilize prints de tela para ilustrar. Indique obrigatoriamente: (a) o que foi implementado, (b) o que não foi concluído, (c) dificuldades técnicas enfrentadas e próximos passos.*

## 4.3. Versão final da aplicação web (sprint 5)

*Descreva e ilustre aqui o desenvolvimento da versão final do sistema web, com foco em refatorações, correções finais e na camada de autenticação/autorização entregue. Utilize prints de tela para ilustrar. Indique obrigatoriamente: (a) o que foi refinado ou adicionado desde a sprint 4, (b) pendências remanescentes, (c) dificuldades técnicas enfrentadas.*

# <a name="c5"></a>5. Testes

## 5.1. Relatório de testes de integração de endpoints automatizados (sprint 4)

*Liste e descreva os testes automatizados dos endpoints criados e planejados para sua solução, implementados com **Jest**. Cubra as duas abordagens:*

- ***White-box*** *— testes unitários de Service que exercitam ramos internos, exceções e regras de negócio (conhecimento da implementação).*
- ***Black-box*** *— testes de integração dos endpoints via Jest + Supertest, verificando apenas o contrato HTTP (status, body, efeito observável), sem depender da implementação interna.*

*Posicione aqui também o relatório de cobertura de testes Jest se houver (através de link ou transcrito para estrutura markdown).*

## 5.2. Testes de usabilidade (sprint 5)

### 5.2.1. Relatório de testes de guerrilha

*Posicione aqui as tabelas com enunciados de tarefas, etapas e resultados de testes de usabilidade. Ou utilize um link para seu relatório de testes (mantenha o link sempre público para visualização).*

### 5.2.2. Relatório de testes SUS (System Usability Scale)

*Posicione aqui o relatório dos testes SUS realizados.*

# <a name="c6"></a>6. Estudo de Mercado e Plano de Marketing (sprint 4)

## 6.1 Resumo Executivo

*Preencher com até 300 palavras, sem necessidade de fonte*

*Apresente de forma clara e objetiva os principais destaques do projeto: oportunidades de mercado, diferenciais competitivos da aplicação web e os objetivos estratégicos pretendidos.*

## 6.2 Análise de Mercado

*a) Visão Geral do Setor (até 250 palavras)*
*Contextualize o setor no qual a aplicação está inserida, considerando aspectos econômicos, tecnológicos e regulatórios. Utilize fontes confiáveis.*

*b) Tamanho e Crescimento do Mercado (até 250 palavras)*
*Apresente dados quantitativos sobre o tamanho atual e projeções de crescimento do mercado. Utilize fontes confiáveis.*

*c) Tendências de Mercado (até 300 palavras)*
*Identifique e analise tendências relevantes (tecnológicas, comportamentais e mercadológicas) que influenciam o setor. Utilize fontes confiáveis.*

## 6.3 Análise da Concorrência

*a) Principais Concorrentes (até 250 palavras)*
*Liste os concorrentes diretos e indiretos, destacando suas principais características e posicionamento no mercado.*

*b) Vantagens Competitivas da Aplicação Web (até 250 palavras)*
*Descreva os diferenciais da sua aplicação em relação aos concorrentes, sem necessidade de citação de fontes.*


## 6.4 Público-Alvo

*a) Segmentação de Mercado (até 250 palavras)*
Descreva os principais segmentos de mercado a serem atendidos pela aplicação. Utilize bases de dados e fontes confiáveis.*

*b) Perfil do Público-Alvo (até 250 palavras)*
*Caracterize o público-alvo com dados demográficos, psicográficos e comportamentais, incluindo necessidades específicas. Utilize fontes obrigatórias.*


## 6.5 Posicionamento

*a) Proposta de Valor Única (até 250 palavras)*
*Defina de maneira clara o que torna a sua aplicação única e valiosa para o mercado.*

*b) Estratégia de Diferenciação (até 250 palavras)*
*Explique como sua aplicação se destacará da concorrência, evidenciando a lógica por trás do posicionamento.*

## 6.6 Estratégia de Marketing 

*a) Produto/Serviço (até 200 palavras)*
*Descreva as funcionalidades, benefícios e diferenciais da aplicação*

*b) Preço (até 200 palavras)*
*Explique o modelo de precificação adotado e justifique com base nas análises anteriores.*

*c) Praça (Distribuição) (até 200 palavras)*
*Apresente os canais digitais utilizados para distribuir e entregar a aplicação ao público.*

*d) Promoção (até 200 palavras)*
*Descreva as estratégias digitais planejadas, como SEO, redes sociais, marketing de conteúdo e campanhas pagas.*

# <a name="c7"></a>7. Conclusões e trabalhos futuros (sprint 5)

*Escreva de que formas a solução da aplicação web atingiu os objetivos descritos na seção 2 deste documento. Indique pontos fortes e pontos a melhorar de maneira geral.*

*Relacione os pontos de melhorias evidenciados nos testes com planos de ações para serem implementadas. O grupo não precisa implementá-las, pode deixar registrado aqui o plano para ações futuras*

*Relacione também quaisquer outras ideias que o grupo tenha para melhorias futuras*

# <a name="c8"></a>8. Referências (sprints 1 a 5)

_Incluir as principais referências de seu projeto, para que seu parceiro possa consultar caso ele se interessar em aprofundar. Um exemplo de referência de livro e de site:_<br>

LUCK, Heloisa. Liderança em gestão escolar. 4. ed. Petrópolis: Vozes, 2010. <br>
SOBRENOME, Nome. Título do livro: subtítulo do livro. Edição. Cidade de publicação: Nome da editora, Ano de publicação. <br>

INTELI. Adalove. Disponível em: https://adalove.inteli.edu.br/feed. Acesso em: 1 out. 2023 <br>
SOBRENOME, Nome. Título do site. Disponível em: link do site. Acesso em: Dia Mês Ano

# <a name="c9"></a>Anexos

*Inclua aqui quaisquer complementos para seu projeto, como diagramas, imagens, tabelas etc. Organize em sub-tópicos utilizando headings menores (use ## ou ### para isso)*
