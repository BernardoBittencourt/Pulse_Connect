# Inteli - Instituto de Tecnologia e Liderança

<p align="center">
<a href="https://www.inteli.edu.br/"><img src="documents/others/assets/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0"></a>
</p>

<h1 align="center">Pulse Mais — SSOT (Single Source of Truth)</h1>

<p align="center">
<img src="assets/logoPulse.png" alt="Pulse Mais" height="90">
</p>

## Grupo 01

### :student: Integrantes

- <a href="https://www.linkedin.com/in/bernardo-bittencourt-27b8643aa">Bernardo de Assis Bittencourt e Silva</a>
- <a href="https://www.linkedin.com/in/breno-gallego-martins/">Breno Gallego Martins</a>
- <a href="https://www.linkedin.com/in/eric-ferraz-52069b3b8/">Eric Pimentel Ferraz</a>
- <a href="https://www.linkedin.com/in/erika-vieira-tech/">Erika Vieira de Souza</a>
- <a href="https://www.linkedin.com/in/gabriel-lorenzo-baglioli-de-loyola/">Gabriel Lorenzo Baglioli de Loyola</a>
- <a href="https://www.linkedin.com/in/guilhermebarbosa-souza">Guilherme Barbosa de Souza</a>
- <a href="https://www.linkedin.com/in/leticia-antunes-0a3a843aa/">Leticia Antunes de Freitas</a>
- <a href="https://www.linkedin.com/in/matteus-haikal-86b2bb39b/">Matteus Ferreira Haikal Giglio</a>

### :teacher: Professores

**Orientador(a)**

- <a href="https://www.linkedin.com/in/juliastateri/">Julia Stateri</a>

**Instrutores**

- <a href="https://www.linkedin.com/in/anacristinadossantos/">Ana Cristina dos Santos</a>
- <a href="https://www.linkedin.com/in/zotovici/">Andréa Zotovici</a>
- <a href="https://www.linkedin.com/in/fabiocassiosouza/">Fábio Cássio de Souza</a>
- <a href="https://www.linkedin.com/in/fernando-pizzo-208b526a/">Fernando Pizzo Ribeiro</a>
- <a href="https://www.linkedin.com/in/vanunes/">Vanessa Tavares Nunes</a>

---

## 📝 Visão geral do sistema

A **Pulse Mais** é uma organização sem fins lucrativos que forma jovens de baixa renda para carreiras em tecnologia. Hoje seus dados ficam fragmentados em planilhas e conversas de WhatsApp, o que dificulta acompanhar a jornada dos alunos e medir o impacto da organização.

Esta aplicação web atua como a **Única Fonte da Verdade (Single Source of Truth — SSOT)** da Pulse Mais. Ela centraliza, em um só lugar:

- **Perfis de alunos e ex-alunos**, com histórico acadêmico e profissional;
- **Registros da jornada** (frequência, atividades, entregas, avaliações e mentorias);
- **Indicadores de impacto** consolidados em dashboards para a coordenação;
- **Importação de dados** em massa via planilhas (CSV/XLSX);
- **Portal de acesso restrito** em que o próprio jovem visualiza seus dados e conquistas.

A arquitetura segue o padrão em camadas **Rotas → Controllers → Services → Repositories**, com o back-end em Node.js/Express + TypeScript e persistência no PostgreSQL gerenciado pelo Supabase.

> 📄 Documentação completa do produto e da arquitetura: **[Web Application Document (WAD)](documents/wad.md)**.

### 🏗 Diagrama de arquitetura

<p align="center">
<img src="documents/others/assets/diagramaArquitetura.png" alt="Diagrama de arquitetura da aplicação Pulse Mais" width="720">
</p>

> Imagem em alta resolução: [`documents/others/assets/diagramaArquitetura.png`](documents/others/assets/diagramaArquitetura.png). O detalhamento de cada camada está na seção de arquitetura do [WAD](documents/wad.md).

## 🎬 Demonstração e deploy

- **Vídeo de demonstração:** _em breve_ (link será adicionado quando o vídeo for gravado).
- **Ambiente de deploy:** _em breve_ (URL pública será adicionada após a publicação).

## 🛠 Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| **Linguagem** | TypeScript |
| **Runtime** | Node.js (18+) |
| **Servidor web** | Express 4 |
| **Banco de dados** | PostgreSQL (gerenciado via Supabase) |
| **Acesso a dados** | `pg` (Pool) e cliente `@supabase/supabase-js` |
| **Views / templates** | EJS + páginas HTML estáticas |
| **Importação de planilhas** | `csv-parser`, `xlsx`, `multer` (upload) |
| **E-mail** | `nodemailer` (SMTP) |
| **Autenticação / hashing** | `bcryptjs` |
| **Configuração** | `dotenv` |
| **Testes** | Jest, `ts-jest`, Supertest |
| **Dev tooling** | `tsx` (hot reload), `tsc`, Husky + Commitlint (Conventional Commits) |

## ✅ Pré-requisitos

Antes de começar, verifique se você tem instalado:

- **Node.js** versão 18 ou superior → [nodejs.org](https://nodejs.org/) — verifique com `node -v`
- **npm** (vem junto com o Node) — verifique com `npm -v`
- **Git** → [git-scm.com](https://git-scm.com/) — verifique com `git -v`
- **VSCode** (recomendado) → [code.visualstudio.com](https://code.visualstudio.com/)
- Acesso ao projeto no **[Supabase](https://supabase.com/)** (ou um banco PostgreSQL próprio) para obter as credenciais do `.env`.

## 💻 Configuração e execução

Os passos abaixo levam, do zero, alguém que acabou de clonar o repositório até ter (i) o back-end rodando, (ii) as migrações aplicadas no banco e (iii) a suíte de **439 testes** executada localmente.

### Passo a passo

**1. Clone o repositório**

```sh
git clone https://git.inteli.edu.br/graduacao/2026-1b/t29/g01.git
cd g01
```

**2. Instale as dependências**

```sh
npm install
```

Aguarde terminar — vai aparecer algo como `added 123 packages`. Esse passo só precisa ser repetido quando alguém adicionar uma nova dependência (`package.json` mudar).

**3. Configure o arquivo `.env`**

O projeto precisa de um arquivo `.env` na raiz do repositório. Ele **não é versionado** (já está no `.gitignore`) — cada pessoa cria o seu a partir do modelo `.env.example`:

```sh
# Mac/Linux
cp .env.example .env

# Windows (PowerShell)
copy .env.example .env
```

Abra o `.env` recém-criado e preencha os valores conforme a seção [**🔑 Variáveis de ambiente**](#-variáveis-de-ambiente) abaixo. As três variáveis **obrigatórias** para subir o servidor são:

- `SUPABASE_URL` + uma chave do Supabase (`SUPABASE_SERVICE_ROLE_KEY` recomendado);
- `DATABASE_URL` (necessária para rodar migrações e o `npm run test:connection`);
- `JWT_SECRET` (necessário para o fluxo de autenticação do Portal — gere com `openssl rand -base64 48`).

> ⚠️ Os valores reais (chaves do Supabase, JWT, SMTP) **não ficam no repositório**. Peça-os ao Bernardo ou ao Matteus no grupo do WhatsApp. Nunca faça commit do `.env` preenchido.

**4. Rode as migrações do banco**

Aplique o schema (tabelas, foreign keys e índices) ao Postgres apontado por `DATABASE_URL`:

```sh
npm run migrate
```

A migração lê `src/db/migrations/migration.sql` e cria todas as tabelas do sistema (`aluno`, `mentor`, `programa`, `avaliacao`, etc.). Em produção (`NODE_ENV=production`) a conexão usa SSL automaticamente.

> Esse passo só é necessário **uma vez** por banco. Quando um novo `.sql` for adicionado em `src/db/migrations/`, rode o comando de novo.

Para validar que a conexão com o Postgres está OK antes de rodar a migração inteira:

```sh
npm run test:connection
```

**5. Suba o servidor (modo desenvolvimento)**

```sh
npm run dev
```

Se tudo estiver certo, o terminal mostra:

```
🚀 Servidor rodando em http://localhost:3000
   Health check: http://localhost:3000/health
```

O servidor precisa ficar rodando neste terminal enquanto você usa a aplicação. `Ctrl+C` encerra; rode `npm run dev` de novo para subir.

**6. Verifique se está funcionando**

Com o servidor no ar, acesse no navegador:

- `http://localhost:3000/health` → deve retornar `{"status":"ok","db":"connected","project":"Pulse Mais G01"}`
- `http://localhost:3000/alunos` → retorna `[]` ou a lista de alunos
- `http://localhost:3000/docs` → documentação navegável de todos os endpoints da API
- `http://localhost:3000/` → front-end (páginas estáticas em `pages/`)

**7. Rode a suíte de testes**

```sh
npm test
```

Resultado esperado quando o `.env` está apontando para um Supabase de testes real:

```
Test Suites: 31 passed, 31 total
Tests:       439 passed, 439 total
```

Se quiser executar **apenas a parte determinística** (que não precisa de banco nem internet — útil em CI/máquinas novas):

```sh
npx jest --testMatch='**/tests/**/*.test.ts'
```

Para o relatório completo de cobertura:

```sh
npm run test:coverage
```

### Comandos disponíveis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe o servidor em modo desenvolvimento (reinicia ao salvar) |
| `npm run build` | Compila o TypeScript (`src/`) para JavaScript (`dist/`) |
| `npm start` | Roda a versão compilada (`dist/server.js`) — use após `npm run build` |
| `npm run migrate` | Executa as migrações do banco de dados (lê `DATABASE_URL`) |
| `npm test` | Roda toda a suíte de testes (439 testes) |
| `npm run test:connection` | Testa apenas a conexão com o PostgreSQL |
| `npm run test:watch` | Roda os testes observando mudanças |
| `npm run test:coverage` | Roda os testes e mostra o relatório de cobertura |

## 🧪 Testes

A suíte é executada com **Jest + ts-jest + Supertest** e cobre as três camadas (services, controllers e integração end-to-end). A execução completa de `npm test` com o `.env` apontando para o Supabase de testes resulta em:

```
Test Suites: 31 passed, 31 total
Tests:       439 passed, 439 total
```

- **Testes determinísticos** (`*.test.ts`) — repositórios e cliente Supabase mockados; rodam sem rede nem banco, em poucos segundos. Para executá-los isoladamente: `npx jest --testMatch='**/tests/**/*.test.ts'`.
- **Testes black-box / integração** (`*.spec.ts`, `integration/*.spec.ts`) — exercitam os endpoints via Supertest contra um Supabase de testes real; exigem o `.env` configurado.

A cobertura da camada Service fica em ~85 % de statements. O detalhamento por caso de teste (CT01–CT32), o mapeamento CT → RN → RF e o relatório de cobertura estão na seção **5.1 do [WAD](documents/wad.md)** e na **Matriz de Rastreabilidade (seção 3.9)**.

## 🔑 Variáveis de ambiente

Todas as variáveis ficam no arquivo `.env` na raiz do projeto. Use o `.env.example` como modelo. **Os exemplos abaixo são fictícios — nunca exponha valores reais de produção.**

| Variável | Obrigatória | Descrição | Exemplo |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Sim | URL base do projeto no Supabase | `https://abcdefgh.supabase.co` |
| `SUPABASE_ANON_KEY` | Sim* | Chave pública (anon). Segura para o front-end com RLS habilitado | `eyJhbGciOiJIUz...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Recomendada | Chave secreta (service_role). **Somente back-end — nunca expor no front-end.** Recomendada para testes com escrita | `eyJhbGciOiJIUz...` |
| `SUPABASE_KEY` | Opcional | Alternativa a `SUPABASE_ANON_KEY` (mesma função) | `eyJhbGciOiJIUz...` |
| `DATABASE_URL` | Sim (migrações/testes) | String de conexão direta ao PostgreSQL, usada pelo pool `pg` e pelas migrações | `postgresql://postgres:senha@db.abcdefgh.supabase.co:5432/postgres` |
| `JWT_SECRET` | Sim (autenticação) | Segredo usado para assinar/validar tokens JWT do login passwordless. Mínimo recomendado: 32 caracteres aleatórios. Veja como gerar abaixo | `K7rH3+xZv9Q...` (48 bytes base64) |
| `PORT` | Não (padrão `3000`) | Porta em que o servidor Express roda | `3000` |
| `SMTP_HOST` | Não | Servidor SMTP para envio de e-mails. Em branco no dev → e-mails só são logados no console | `smtp.exemplo.com` |
| `SMTP_PORT` | Não | Porta do servidor SMTP | `587` |
| `SMTP_USER` | Não | Usuário de autenticação SMTP | `seu_usuario@exemplo.com` |
| `SMTP_PASS` | Não | Senha de autenticação SMTP | `sua_senha_smtp` |
| `SMTP_FROM` | Não | Remetente exibido nos e-mails enviados | `noreply@pulsemais.com.br` |

> \* É necessário ao menos **uma** chave do Supabase. A aplicação tenta, nesta ordem: `SUPABASE_SERVICE_ROLE_KEY` → `SUPABASE_KEY` → `SUPABASE_ANON_KEY`.

**Onde encontrar as chaves do Supabase:** acesse [supabase.com](https://supabase.com) → abra o projeto → **Settings** (engrenagem) → **API Keys** → seção **Legacy anon, service_role API keys**. Copie a `URL`, o `anon`/`publishable` e o `service_role`. A `DATABASE_URL` fica em **Settings → Database → Connection string**.

### Gerando o `JWT_SECRET`

O `JWT_SECRET` faz na Pulse Mais o papel de uma `SESSION_SECRET` — é a chave simétrica que o back-end usa para assinar os tokens do login passwordless (`POST /auth/login`) e para validar os tokens recebidos nas requisições autenticadas. **Cada ambiente (dev, staging, produção) deve ter um valor próprio**, e o valor de produção **nunca** deve ser commitado nem compartilhado fora do canal seguro do time.

Para gerar um segredo forte (48 bytes em base64), use um destes comandos:

```sh
# macOS / Linux (recomendado)
openssl rand -base64 48

# Node.js (cross-platform)
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Cole o valor gerado em `JWT_SECRET` no `.env`. Em desenvolvimento local, qualquer string aleatória de 32+ caracteres funciona — só não use valores triviais como `secret` ou `123`.

## 📁 Estrutura de pastas

```
g01/
├── assets/                 # Imagens e elementos estáticos (logo, ícones)
├── css/                    # Folhas de estilo das páginas do front-end
├── js/                     # Scripts do front-end (uma por página/tela)
├── pages/                  # Páginas HTML do front-end (dashboards, perfis, login...)
├── documents/              # Documentação do projeto
│   ├── wad.md              #   Web Application Document (WAD) — documento principal
│   └── others/             #   Diagramas, artefatos, padrões e materiais de apoio
│       └── assets/         #     Imagens dos diagramas (arquitetura, ER, casos de uso)
├── src/                    # Código-fonte do back-end
│   ├── server.ts           #   Ponto de entrada — sobe o servidor Express
│   ├── app.ts              #   Configuração do Express (middlewares e rotas)
│   ├── routes/             #   Define URLs e métodos HTTP de cada recurso
│   ├── controllers/        #   Recebem as requisições HTTP e devolvem respostas
│   ├── services/           #   Regras de negócio do sistema
│   ├── repositories/       #   Consultas ao banco de dados
│   ├── db/                 #   Conexão com o banco (pool pg, cliente Supabase) e migrações
│   │   └── migrations/     #     migration.sql e script de migração
│   ├── middlewares/        #   Tratamento global de erros
│   ├── helpers/            #   Funções auxiliares reutilizáveis (ex: asyncHandler)
│   ├── errors/             #   Classes de erro customizadas (AppError)
│   ├── docs/               #   Documentação navegável da API (/docs)
│   ├── views/              #   Templates EJS renderizados pelo servidor
│   └── tests/              #   Testes unitários e de integração (Jest)
├── .env.example            # Modelo de variáveis de ambiente
├── package.json            # Dependências e scripts npm
├── tsconfig.json           # Configuração do TypeScript
└── README.md               # Este arquivo
```

## 🐛 Problemas comuns

**"Cannot find module" ou erro de dependência**
→ Rode `npm install` novamente.

**`db: disconnected` no `/health`**
→ Verifique se o `.env` existe na raiz e se `SUPABASE_URL` e a chave do Supabase estão corretas (sem espaços nem aspas extras).

**`DATABASE_URL is not defined in the environment variables` ao rodar `npm run migrate`**
→ Adicione `DATABASE_URL` ao `.env` com a string de conexão do Supabase (`Settings → Database → Connection string`).

**`JWT_SECRET não configurado nas variáveis de ambiente` ao tentar login**
→ Adicione `JWT_SECRET` ao `.env`. Gere um valor com `openssl rand -base64 48` (veja a seção [Gerando o JWT_SECRET](#gerando-o-jwt_secret)).

**Porta 3000 já em uso**
→ Mude o valor de `PORT` no `.env` para `3001` (ou outro número).

**`tsx: command not found`**
→ Rode `npm install` novamente.

**`npm test` falha com erro de conexão com Supabase**
→ A suíte completa exige `.env` apontando para um Supabase **de testes** (não o de produção). Se quiser rodar só os testes que não dependem de banco/rede, use `npx jest --testMatch='**/tests/**/*.test.ts'`.

## 🗃 Histórico de lançamentos

- **0.3.0** — Consolidação da qualidade: suíte de testes automatizados ampliada (31 suítes / 439 testes, todos aprovados), Matriz de Rastreabilidade (RTM) validada contra os testes e documentação do WAD finalizada para entrega.
- **0.2.0** — Segunda versão funcional do back-end: fluxos principais operando (alunos, eventos, mentorias, dashboards, importação) e documentação da API em `/docs`.
- **0.1.0** — Estrutura inicial do projeto, modelagem do banco de dados e wireframes.

## 📋 Licença

<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1"><p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><a property="dct:title" rel="cc:attributionURL" href="https://github.com/Intelihub/Template_M2/">MODELO GIT INTELI</a> by <a rel="cc:attributionURL dct:creator" property="cc:attributionName" href="https://www.inteli.edu.br/">Inteli e Grupo 01</a> is licensed under <a href="http://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Attribution 4.0 International</a>.</p>
