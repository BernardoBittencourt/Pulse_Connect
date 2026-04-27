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

A Pulse Mais é uma organização sem fins lucrativos de impacto social cuja missão consiste em impulsionar jovens talentos de baixa renda a conquistar carreiras em tecnologia. Atendendo jovens entre 17 e 26 anos provenientes de escolas públicas e regiões periféricas de São Paulo, a instituição já formou mais de 130 jovens em seus programas, empregou mais de 75 e atingiu mais de 1.000 pessoas até 2025, por meio de programas de qualificação profissional, mentorias e uma rede de talentos estruturada em quatro pilares: empregabilidade, educação continuada, ecossistema e saúde mental(INSTITUCIONAL PULSE MAIS, 2026).

Apesar do crescimento expressivo, a instituição enfrenta uma problemática crítica em sua gestão interna: os dados dos alunos encontram-se fragmentados em múltiplas planilhas isoladas por projeto e ano, complementadas por registros dispersos em conversas de WhatsApp. Essa dispersão impede a construção de uma visão consolidada da jornada do jovem, gera dependência da memória individual da equipe e compromete a análise precisa de indicadores de impacto social a longo prazo, dificultando, assim, a tomada de decisão estratégica e a identificação precoce de riscos de evasão(TAPI, 2026).

Para a resolução desses desafios, propõe-se o desenvolvimento de uma aplicação web centralizada que atuará como a Única Fonte da Verdade (SSOT) da instituição. A plataforma servirá como motor central de dados de alunos e ex-alunos, consolidando desde registros de frequência, mentorias e participação em eventos até indicadores de empregabilidade e renda em dashboards intuitivos. Com isso, espera-se que a equipe passe a atuar de forma mais consultiva, preventiva e baseada em dados históricos acessíveis, otimizando tanto a retenção dos jovens quanto às estratégias de inserção no mercado de trabalho em tecnologia.

# <a name="c2"></a>2. Visão Geral da Aplicação Web (sprint 1)

## 2.1. Escopo do Projeto (sprints 1 e 4)

### 2.1.1. Modelo de 5 Forças de Porter (sprint 1)

A rivalidade entre concorrentes é média. O segmento apresenta crescimento e intensificação competitiva, com organizações como Reprograma, Instituto PROA, Laboratória e PrograMaria disputando financiadores, mentores e visibilidade. A Pulse Mais diferencia-se por seu método próprio que integra aulas interativas, mentorias executivas e bolsas, além de histórico comprovado de empregabilidade. A tendência é de aumento da rivalidade conforme diversidade em tecnologia ganha relevância corporativa (ABStartups, 2023; McKinsey, 2020).

A ameaça de novos entrantes é média. Apesar da baixa barreira operacional para criação de programas educacionais, fatores como reputação institucional, rede de mentores, parcerias com empresas e validação pedagógica funcionam como barreiras relevantes. O avanço de iniciativas ESG financiadas por grandes empresas tende a elevar essa ameaça (Porter, 2008; Deloitte, 2022).

O poder de barganha dos fornecedores é baixo a médio. Mentores voluntários e espaços físicos possuem baixo poder devido à ampla oferta e à natureza institucional das relações. Plataformas de ensino digital (LMS) apresentam poder moderado, especialmente quando há dependência tecnológica, embora mitigável com soluções próprias (OECD, 2021).

O poder de barganha dos clientes é médio. Os jovens atendidos possuem baixo poder individual, mas alto impacto coletivo na reputação da organização. Empresas parceiras exercem poder moderado, podendo buscar talentos em outras fontes. A retenção depende da qualidade da formação e dos resultados gerados (Porter, 2008).

A ameaça de produtos substitutos é alta. Bootcamps pagos, cursos online (Coursera, Alura, DIO) e programas públicos oferecem alternativas acessíveis. A diferenciação da Pulse Mais está no modelo gratuito, suporte integral e acompanhamento pós-formação, reduzindo parcialmente essa pressão (HolonIQ, 2023).

Figura 1: Template 5 Forças de Porter
<img src="../assets/cincoForcasPorter">
Fonte: Produção dos Autores (2026)

### 2.1.2. Análise SWOT da Instituição Parceira (sprint 1)

_Preencha com até 100 palavras – sem necessidade de fonte_

_Apresente uma visão geral da situação do parceiro com base na matriz SWOT (forças, fraquezas, oportunidades e ameaças). Foque na relação com os concorrentes e o posicionamento da instituição._

### 2.1.3. Solução (sprints 1 a 5)

**1- Problema a ser resolvido**
Identificou-se que os dados dos alunos e ex-alunos da Pulse Mais encontram-se fragmentados em múltiplas planilhas isoladas por projeto e ano, complementadas por registros dispersos em conversas de WhatsApp. Essa fragmentação impede a construção de uma visão consolidada da jornada do jovem, gera dependência da memória individual da equipe e inviabiliza a análise de indicadores de impacto social a longo prazo.

**2- Dados disponíveis:**
Identificaram-se três fontes de dados existentes na instituição (TAPI, 2026): o "Planilhão de Jovens do Framework", planilha principal de gestão dos alunos; relatórios de atividades exportados em formato .csv pela plataforma de gestão de aulas; e o edital do programa principal, contendo critérios de seleção, perfil do público-alvo e estrutura curricular dos cursos oferecidos.

**3- Solução proposta**
Propõe-se o desenvolvimento de uma aplicação web centralizada que estabelecerá a Single Source of Truth (SSOT) da instituição (TAPI, 2026). Construída com HTML, CSS e JavaScript no front-end, Node.js no back-end e banco de dados SQLite, a plataforma consolidará perfis de alunos, registros de jornada, indicadores de impacto e um portal de acesso restrito ao próprio jovem.

**4- Forma de utilização da solução**
A plataforma será utilizada por dois perfis de usuários (TAPI, 2026): a equipe interna da Pulse Mais, responsável pelo registro de frequências, mentorias, eventos e anotações qualitativas sobre cada jovem; e os próprios alunos e ex-alunos, que acessarão um portal restrito para visualizar e atualizar seus dados cadastrais e de perfil.

**5- Benefícios esperados**
Espera-se que a solução proporcione centralização de dados, redução do tempo de busca por informações históricas e capacidade de ação preventiva contra riscos de evasão (TAPI, 2026). Adicionalmente, prevê-se melhoria na estratégia de empregabilidade baseada em dados históricos, aumento do engajamento da rede de talentos e personalização do atendimento ao jovem.

**6- Critério de sucesso e como será avaliado**
Considera-se a solução bem-sucedida quando a equipe da Pulse Mais conseguir registrar e consultar a jornada completa de um jovem em uma única interface, eliminando a dependência das planilhas atuais. A avaliação será realizada pelos pontos focais da instituição por meio de reuniões periódicas de acompanhamento e testes funcionais ao final de cada sprint.

### 2.1.4. Value Proposition Canvas (sprint 1):

### Proposta de Valor:

<figure style="text-align: center; margin: 1.5rem auto;">
  <img src="./outros/pvc.png" alt="Canvas da proposta de valor" width="620">
  <figcaption>
     Canvas da proposta de valor da Pulse Mais.
    <br>
    Fonte: Elaborado pelo grupo com base em Strategyzer (2026).
  </figcaption>
</figure>

**Produtos e Serviços:**

Plataforma web única: Uma plataforma web que centraliza tudo o que existe hoje espalhado em planilhas e WhatsApp. Oferece um cadastro único para cada jovem, com histórico completo acessível em pouco tempo e em um só lugar.

Painel indicadores automáticos: Dashboard com os indicadores que a equipe já precisa reportar, como quantos jovens estão empregados, em qual empresa e há quanto tempo, permitindo que a equipe não precise montar isso manualmente a cada reunião.

Registro jornada digital: Módulo de registro de jornada onde qualquer membro da equipe lança frequência, eventos e mentorias. Além disso, o psicólogo registra observações de saúde mental com acesso exclusivo.

Portal do aluno: Portal do próprio aluno, onde ele acessa, atualiza o perfil e acompanha sua trajetória, permitindo também que o jovem preencha sozinho seus dados e sua evolução.

**Aliviadores de Dor:**

Fim das planilhas: Acaba com a grande quantidade de planilhas espalhadas e coloca tudo em um banco só, estruturado para receber todos os dados dos projetos ao longo do tempo.

Centraliza dados históricos: Permite que todos os membros tenham conhecimentos específicos de cada aluno por meio do histórico que fica no sistema.

Preserva memória equipe: Possibilita a criação de registros que fiquem em um lugar fixo, com data e contexto, rastreáveis quando alguém precisar revisitar em algum momento posterior.

Contextualiza registros antigos: Permite registrar, em tempo real, frequência e engajamento dos alunos, facilitando a identificação de alunos que apresentam um perfil de desistência.

**Criadores de Ganho:**

Jornada tela única: A jornada completa de qualquer aluno aparece em uma única tela, sem a necessidade de abrir planilhas de anos diferentes para montar o histórico de alguém durante uma reunião.

Filtros busca rápida: Filtros que deixam a equipe encontrar, em pouco tempo, jovens com o perfil certo para uma vaga ou programa, sem depender da memória de quem esteve presente, facilitando a busca.

Relatórios de impacto fáceis: Relatórios que trazem impacto e que se montam a partir dos dados já cadastrados, sem precisar consolidar tudo do zero toda vez que um parceiro pede números.

Decisões por dados: Dados históricos reais para embasar decisões, como, por exemplo, qual turma teve mais evasão, qual tipo de mentoria se correlaciona com empregabilidade ou onde vale investir mais atenção.

### Perfil do Cliente:

**Tarefas do Cliente:**

Acompanhar cada jovem: Acompanhar cada jovem individualmente por meio do registro de presença nas aulas, participação em eventos, mentorias recebidas e como ele está evoluindo ao longo dos meses.

Registrar frequências diárias: Identificar quem está em risco de desistir antes que isso aconteça por meio da análise de queda de frequência e silêncio nos canais, sinais que ficam invisíveis quando os dados estão espalhados.

Reportar aos parceiros: Produzir relatórios de impacto para patrocinadores e parceiros com informações sobre quantos jovens estão empregados, quantos entraram na faculdade e o que mudou na vida deles após o programa.

Encontrar perfis ideais: Encontrar o perfil certo quando surge uma oportunidade, vaga, evento ou programa de bolsas, sem precisar vasculhar planilhas para lembrar quem se encaixa no perfil (Institucional Pulse Mais, 2026).

**Dores:**

Dados muito espalhados: Informações importantes sobre um aluno, decisões tomadas, contextos relevantes e combinados feitos ficam enterrados em conversas de WhatsApp que ninguém vai achar depois.

Muitas planilhas diferentes: Os dados de cada projeto ficam em uma planilha própria, com colunas que mudaram ao longo dos anos, e montar qualquer visão consolidada exige horas de trabalho manual antes de começar.

Perda memória institucional: Quando alguém da equipe sai, um pedaço da memória institucional vai junto, pois o histórico dos jovens depende de quem esteve presente e não de um sistema que registra tudo.

Trabalho manual excessivo: Sem dados atualizados e acessíveis, fica difícil saber com precisão o que está funcionando nos programas e o que precisa mudar antes da próxima turma começar (TAPI, 2026).

**Ganhos:**

Mais tempo foco: Menos tempo procurando informação espalhada e mais tempo fazendo o que realmente importa, como apoiar o jovem, articular parcerias e planejar os próximos programas.

Histórico completo acessível: Atendimento que parte de um contexto real. Quando a equipe sabe o histórico completo do jovem, a conversa começa de um ponto muito mais útil, ganhando tempo e profundidade nas reuniões.

Visão longo prazo: Uma visão de longo prazo dos jovens que fazem parte dos programas, permitindo acompanhar o que acontece 2, 3 ou 5 anos depois de formados, dado que nenhuma planilha anual consegue capturar.

Maior credibilidade externa: Transparência com quem financia a operação. Dados consistentes e bem organizados passam credibilidade em reuniões com parceiros e facilitam a captação de novos apoiadores para a ONG.

### 2.1.5. Matriz de Riscos do Projeto (sprint 1)

_Sem limite de palavras – usar template do curso_

_Registre na matriz os riscos identificados no projeto._

## 2.2. Personas (sprint 1)

_Posicione aqui suas Personas em forma de texto markdown com imagens, ou como imagem de template preenchido. Atualize esta seção ao longo do módulo se necessário._

## 2.3. User Stories (sprints 1 a 5)

_Posicione aqui a lista de User Stories levantadas para o projeto. Siga o template de User Stories e utilize a mesma referência USXX no roadmap de seu quadro Kanban. Indique todas as User Stories mapeadas, mesmo aquelas que não forem implementadas ao longo do projeto. Não se esqueça de explicar o INVEST das 5 User Stories prioritárias_

_ATUALIZE ESTA SEÇÃO SEMPRE QUE ALGUMA DEMANDA MUDAR EM SEU PROJETO_

_Template de User Story_
Identificação | USXX (troque XX por numeração ordenada das User Stories)
--- | ---
Persona | nome da Persona
User Story | "como (papel/perfil), posso (ação/meta), para (benefício/razão)"
Critério de aceite 1 | CR1: descrever cenário + testes de aceite
Critério de aceite 2 | CR2: descrever cenário + testes de aceite
Critério de aceite ... | CR...
Critérios INVEST | _(Por que é Independente? Por que é Negociável? Por que é Valorosa? Por que é Estimável? Por que é Pequena? Por que é Testável?)_

# <a name="c3"></a>3. Projeto da Aplicação Web (sprints 1 a 5)

## 3.1. Requisitos do Sistema (sprints 1 a 5)

_Esta seção formaliza o que o sistema deve fazer, sob quais regras e com quais qualidades. Atualize a cada sprint conforme os requisitos evoluem._

### 3.1.1. Requisitos Funcionais (sprint 1, refinar até sprint 5)

_Liste os RF numerados de forma objetiva e verificável. Cada RF deve poder ser convertido em caso de teste._

| ID    | Descrição | Prioridade | Status       |
| ----- | --------- | ---------- | ------------ |
| RF001 | ...       | Alta       | Implementado |
| RF002 | ...       | Média      | Planejado    |

### 3.1.2. Regras de Negócio (sprint 1, refinar até sprint 5)

_Numere e redija as RN de forma implementável e testável. Toda RN deve ter pelo menos um teste automatizado associado a partir da sprint 3._

| ID   | Descrição | RF associado |
| ---- | --------- | ------------ |
| RN01 | ...       | RF001        |
| RN02 | ...       | RF001        |

### 3.1.3. Requisitos Não Funcionais — 8 Eixos ISO/IEC 25010 (sprints 1 a 5)

_Preencha os 8 eixos. Cada eixo deve ter ao menos um RNF verificável (com métrica, limite ou critério concreto) ou justificativa explícita de ausência. Evolua do conceitual (sprint 1) ao técnico mensurável (sprint 5)._

| Eixo                     | Requisito | Métrica / Critério | Como atendido |
| ------------------------ | --------- | ------------------ | ------------- |
| USAB — Usabilidade       | ...       | ...                | ...           |
| CONF — Confiabilidade    | ...       | ...                | ...           |
| DES — Desempenho         | ...       | p95 < X ms         | ...           |
| SUP — Suportabilidade    | ...       | ...                | ...           |
| SEG — Segurança          | ...       | ...                | ...           |
| CAP — Capacidade         | ...       | ...                | ...           |
| REST — Restrições Design | ...       | ...                | ...           |
| ORG — Organizacionais    | ...       | ...                | ...           |

### 3.1.4. Matriz RF → RN → Endpoint (sprints 3 a 5)

_Matriz de cobertura mostrando quais RN e endpoints implementam cada RF._

| RF    | RN associadas | Endpoint    | Método |
| ----- | ------------- | ----------- | ------ |
| RF001 | RN01, RN02    | `/usuarios` | POST   |

## 3.2. Arquitetura (sprints 1 a 5)

### 3.2.1. Diagrama de Arquitetura (sprints 3 e 4)

_Posicione aqui o diagrama de arquitetura da solução, indicando as camadas principais (Controller, Service, Repository, Model) e suas responsabilidades. Atualize sempre que necessário._

### 3.2.2. Diagrama de Casos de Uso (sprint 1)

_Apresente o diagrama de casos de uso com atores (boneco), casos (elipse) e as relações `<<include>>` / `<<extend>>` com semântica correta. Consulte a notação de referência em `in02/suporte/use-case_3.0_v1.0.pdf`._

### 3.2.3. Diagrama de Classes do Domínio (sprint 2)

_Diagrama UML de classes com entidades, atributos, relacionamentos e responsabilidades. Diferencie **associação**, **agregação** (losango vazio), **composição** (losango cheio) e **herança** (triângulo vazio). Multiplicidade explícita em toda associação._

### 3.2.4. Diagrama de Sequência UML (sprint 3)

_Ao menos um fluxo prioritário, mostrando a interação entre as camadas Controller → Service → Repository → Banco. Linhas de vida verticais, ativação correta, mensagens síncronas e assíncronas diferenciadas, retornos tracejados._

### 3.2.5. Diagrama de Atividades ou Estados (sprint 3)

_Ao menos um fluxo relevante em UML ou BPMN. Use a notação da ferramenta escolhida de forma consistente (sem misturar convenções)._

### 3.2.6. Diagrama de Implantação (sprints 4 e 5)

_Diagrama UML de deployment mostrando nós físicos, artefatos e canais de comunicação. Representa a visão Engineering + Technology do RM-ODP._

### 3.2.7. Padrões de Projeto Aplicados (sprints 3 a 5)

_Documente os design patterns utilizados (Repository, Strategy, Factory, DTO etc.) e quais princípios SOLID se aplicam. Justifique a adoção de cada padrão com base em uma necessidade real do projeto._

## 3.3. Wireframes (sprint 2)

_Posicione aqui as imagens do wireframe construído para sua solução e, opcionalmente, o link para acesso (mantenha o link sempre público para visualização)_

## 3.4. Guia de estilos (sprint 3)

_Descreva aqui orientações gerais para o leitor sobre como utilizar os componentes do guia de estilos de sua solução_

### 3.4.1 Cores

_Apresente aqui a paleta de cores, com seus códigos de aplicação e suas respectivas funções_

### 3.4.2 Tipografia

_Apresente aqui a tipografia da solução, com famílias de fontes e suas respectivas funções_

### 3.4.3 Iconografia e imagens

_(esta subseção é opcional, caso não existam ícones e imagens, apague esta subseção)_

_posicione aqui imagens e textos contendo exemplos padronizados de ícones e imagens, com seus respectivos atributos de aplicação, utilizadas na solução_

## 3.5 Protótipo de alta fidelidade (sprint 3)

_posicione aqui algumas imagens demonstrativas de seu protótipo de alta fidelidade e o link para acesso ao protótipo completo (mantenha o link sempre público para visualização)_

## 3.6. Modelagem do banco de dados (sprints 2 e 4)

### 3.6.1. Modelo Entidade-Relacionamento (ER) (sprint 2)

_Apresente o modelo ER conceitual com entidades, atributos e relacionamentos. Use notação consistente (Chen ou Crow's Foot — não misture)._

### 3.6.2. Diagrama Entidade-Relacionamento (DER) (sprint 2)

_Posicione aqui o DER com cardinalidades explícitas em ambos os lados de cada relação e identificação de PK/FK. O DER deve ser coerente com o diagrama de classes (3.2.3)._

### 3.6.3. Modelo Relacional e Modelo Físico (sprints 2 e 4)

_Posicione aqui os diagramas de modelos relacionais do banco de dados, apresentando todos os esquemas de tabelas e suas relações. Inclua as migrations DDL numeradas e reproduzíveis (`CREATE TABLE`, `CREATE INDEX`, constraints `NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK`). Utilize texto para complementar suas explicações quando necessário._

### 3.6.4. Consultas SQL e lógica proposicional (sprint 2)

_posicione aqui uma lista de consultas SQL compostas, realizadas pelo back-end da aplicação web, com sua respectiva lógica proposicional, descrita conforme template abaixo. Lembre-se que para usar LaTeX em markdown, basta você colocar as expressões entre $ ou $$_

_Template de SQL + lógica proposicional_
#1 | ---
--- | ---
**Expressão SQL** | SELECT \* FROM suppliers WHERE (state = 'California' AND supplier_id <> 900) OR (supplier_id = 100);
**Proposições lógicas** | $A$: O estado é 'California' (state = 'California') <br> $B$: O ID do fornecedor não é 900 (supplier_id ≠ 900) <br> $C$: O ID do fornecedor é 100 (supplier_id = 100)
**Expressão lógica proposicional** | $(A \land B) \lor C$
**Tabela Verdade** | <table> <thead> <tr> <th>$A$</th> <th>$B$</th> <th>$C$</th> <th>$(A \land B)$</th> <th>$(A \land B) \lor C$</th> </tr> </thead> <tbody> <tr> <td>F</td> <td>F</td> <td>F</td> <td>F</td> <td>F</td> </tr> <tr> <td>F</td> <td>F</td> <td>V</td> <td>F</td> <td>V</td> </tr> <tr> <td>F</td> <td>V</td> <td>F</td> <td>F</td> <td>F</td> </tr> <tr> <td>F</td> <td>V</td> <td>V</td> <td>F</td> <td>V</td> </tr> <tr> <td>V</td> <td>F</td> <td>F</td> <td>F</td> <td>F</td> </tr> <tr> <td>V</td> <td>F</td> <td>V</td> <td>F</td> <td>V</td> </tr> <tr> <td>V</td> <td>V</td> <td>F</td> <td>V</td> <td>V</td> </tr> <tr> <td>V</td> <td>V</td> <td>V</td> <td>V</td> <td>V</td> </tr> </tbody> </table>

_Dica: edite a tabela verdade fora do markdown, para ter melhor controle_

## 3.7. WebAPI e endpoints (sprints 3 e 4)

_Utilize um link para outra página de documentação contendo a descrição completa de cada endpoint. Ou descreva aqui cada endpoint criado para seu sistema._

_Cada endpoint deve conter endereço, método (GET, POST, PUT, PATCH, DELETE), header, body, formatos de response e os status codes possíveis (200, 201, 204, 400, 401, 403, 404, 409, 422, 500)._

## 3.8. Autenticação, Autorização e Resiliência (sprint 5)

### 3.8.1. Autenticação

_Descreva o fluxo de autenticação implementado: persistência de senha com hash bcrypt/argon2 (parâmetros de custo explícitos e justificados), validação de credenciais e criação de sessão. Senhas em texto plano no banco não são aceitas._

### 3.8.2. Controle de sessão

_Descreva o controle de sessão baseado em `session id` persistido em tabela própria, com expiração. Se optar por JWT, justifique a escolha explicando os trade-offs (stateless, não revogável, payload exposto)._

### 3.8.3. Autorização

_Descreva as regras de autorização por rota e por operação, baseadas no perfil do usuário autenticado. A verificação deve ocorrer no backend — o frontend nunca é fonte de verdade para autorização._

### 3.8.4. Estratégias de Resiliência

_Descreva as estratégias aplicadas no tratamento de falhas de rede: timeout, retry com backoff exponencial, circuit breaker e idempotência em operações críticas (`PUT`, `DELETE`, operações de pagamento etc.)._

## 3.9. Matriz de Rastreabilidade (RTM) (sprints 3 a 5)

_A RTM consolida a rastreabilidade completa do sistema. Um elo quebrado invalida toda a cadeia — mantenha-a atualizada a cada sprint. A partir da sprint 3 não deve haver lacunas nos fluxos centrais._

| Persona | RF    | RN   | Endpoint    | Tela     | Teste | Evidência                          |
| ------- | ----- | ---- | ----------- | -------- | ----- | ---------------------------------- |
| ...     | RF001 | RN01 | `/usuarios` | Cadastro | CT02  | print, log, relatório de cobertura |

# <a name="c4"></a>4. Desenvolvimento da Aplicação Web

## 4.1. Primeira versão da aplicação web (sprint 3)

_Descreva e ilustre aqui o desenvolvimento da primeira versão do sistema web. Utilize prints de tela para ilustrar. Indique obrigatoriamente: (a) o que foi implementado, (b) o que não foi concluído, (c) dificuldades técnicas enfrentadas e próximos passos._

## 4.2. Segunda versão da aplicação web (sprint 4)

_Descreva e ilustre aqui o desenvolvimento da segunda versão do sistema web, com foco no que foi consolidado entre a primeira versão funcional e o sistema operacional integrado. Utilize prints de tela para ilustrar. Indique obrigatoriamente: (a) o que foi implementado, (b) o que não foi concluído, (c) dificuldades técnicas enfrentadas e próximos passos._

## 4.3. Versão final da aplicação web (sprint 5)

_Descreva e ilustre aqui o desenvolvimento da versão final do sistema web, com foco em refatorações, correções finais e na camada de autenticação/autorização entregue. Utilize prints de tela para ilustrar. Indique obrigatoriamente: (a) o que foi refinado ou adicionado desde a sprint 4, (b) pendências remanescentes, (c) dificuldades técnicas enfrentadas._

# <a name="c5"></a>5. Testes

## 5.1. Relatório de testes de integração de endpoints automatizados (sprint 4)

_Liste e descreva os testes automatizados dos endpoints criados e planejados para sua solução, implementados com **Jest**. Cubra as duas abordagens:_

- **_White-box_** _— testes unitários de Service que exercitam ramos internos, exceções e regras de negócio (conhecimento da implementação)._
- **_Black-box_** _— testes de integração dos endpoints via Jest + Supertest, verificando apenas o contrato HTTP (status, body, efeito observável), sem depender da implementação interna._

_Posicione aqui também o relatório de cobertura de testes Jest se houver (através de link ou transcrito para estrutura markdown)._

## 5.2. Testes de usabilidade (sprint 5)

### 5.2.1. Relatório de testes de guerrilha

_Posicione aqui as tabelas com enunciados de tarefas, etapas e resultados de testes de usabilidade. Ou utilize um link para seu relatório de testes (mantenha o link sempre público para visualização)._

### 5.2.2. Relatório de testes SUS (System Usability Scale)

_Posicione aqui o relatório dos testes SUS realizados._

# <a name="c6"></a>6. Estudo de Mercado e Plano de Marketing (sprint 4)

## 6.1 Resumo Executivo

_Preencher com até 300 palavras, sem necessidade de fonte_

_Apresente de forma clara e objetiva os principais destaques do projeto: oportunidades de mercado, diferenciais competitivos da aplicação web e os objetivos estratégicos pretendidos._

## 6.2 Análise de Mercado

_a) Visão Geral do Setor (até 250 palavras)_
_Contextualize o setor no qual a aplicação está inserida, considerando aspectos econômicos, tecnológicos e regulatórios. Utilize fontes confiáveis._

_b) Tamanho e Crescimento do Mercado (até 250 palavras)_
_Apresente dados quantitativos sobre o tamanho atual e projeções de crescimento do mercado. Utilize fontes confiáveis._

_c) Tendências de Mercado (até 300 palavras)_
_Identifique e analise tendências relevantes (tecnológicas, comportamentais e mercadológicas) que influenciam o setor. Utilize fontes confiáveis._

## 6.3 Análise da Concorrência

_a) Principais Concorrentes (até 250 palavras)_
_Liste os concorrentes diretos e indiretos, destacando suas principais características e posicionamento no mercado._

_b) Vantagens Competitivas da Aplicação Web (até 250 palavras)_
_Descreva os diferenciais da sua aplicação em relação aos concorrentes, sem necessidade de citação de fontes._

## 6.4 Público-Alvo

_a) Segmentação de Mercado (até 250 palavras)_
Descreva os principais segmentos de mercado a serem atendidos pela aplicação. Utilize bases de dados e fontes confiáveis.\*

_b) Perfil do Público-Alvo (até 250 palavras)_
_Caracterize o público-alvo com dados demográficos, psicográficos e comportamentais, incluindo necessidades específicas. Utilize fontes obrigatórias._

## 6.5 Posicionamento

_a) Proposta de Valor Única (até 250 palavras)_
_Defina de maneira clara o que torna a sua aplicação única e valiosa para o mercado._

_b) Estratégia de Diferenciação (até 250 palavras)_
_Explique como sua aplicação se destacará da concorrência, evidenciando a lógica por trás do posicionamento._

## 6.6 Estratégia de Marketing

_a) Produto/Serviço (até 200 palavras)_
_Descreva as funcionalidades, benefícios e diferenciais da aplicação_

_b) Preço (até 200 palavras)_
_Explique o modelo de precificação adotado e justifique com base nas análises anteriores._

_c) Praça (Distribuição) (até 200 palavras)_
_Apresente os canais digitais utilizados para distribuir e entregar a aplicação ao público._

_d) Promoção (até 200 palavras)_
_Descreva as estratégias digitais planejadas, como SEO, redes sociais, marketing de conteúdo e campanhas pagas._

# <a name="c7"></a>7. Conclusões e trabalhos futuros (sprint 5)

_Escreva de que formas a solução da aplicação web atingiu os objetivos descritos na seção 2 deste documento. Indique pontos fortes e pontos a melhorar de maneira geral._

_Relacione os pontos de melhorias evidenciados nos testes com planos de ações para serem implementadas. O grupo não precisa implementá-las, pode deixar registrado aqui o plano para ações futuras_

_Relacione também quaisquer outras ideias que o grupo tenha para melhorias futuras_

# <a name="c8"></a>8. Referências (sprints 1 a 5)

INTELI; PULSE MAIS. TAPI — Termo de Abertura de Projeto Inteli: 1AMD2 — Aplicação Web Pulse Mais. São Paulo: Inteli, 2026.

PULSE MAIS. Apresentação Executiva Pulse Mais 2026. São Paulo: Pulse Mais, 2026.

PULSE MAIS. Apresentação Institucional Pulse Mais 2026. São Paulo: Pulse Mais, 2026.

STRATEGYZER. https://www.strategyzer.com/library/the-value-proposition-canvas. São Paulo: strategyzer.com ,2026.

# <a name="c9"></a>Anexos

_Inclua aqui quaisquer complementos para seu projeto, como diagramas, imagens, tabelas etc. Organize em sub-tópicos utilizando headings menores (use ## ou ### para isso)_
