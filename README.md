# Inteli - Instituto de Tecnologia e Liderança

<p align="center">
<a href= "https://www.inteli.edu.br/"><img src="/assets/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0"></a>
</p>

# Pulse Mais — SSOT

## Grupo 01

## :student: Integrantes:

- <a href="https://www.linkedin.com/">Nome do integrante 1</a>
- <a href="https://www.linkedin.com/">Nome do integrante 2</a>
- <a href="https://www.linkedin.com/">Nome do integrante 3</a>
- <a href="https://www.linkedin.com/">Nome do integrante 4</a>
- <a href="https://www.linkedin.com/">Nome do integrante 5</a>
- <a href="https://www.linkedin.com/">Nome do integrante 6</a>
- <a href="https://www.linkedin.com/">Nome do integrante 7</a>

## :teacher: Professores:

### Orientador(a)

- <a href="https://www.linkedin.com/">Nome do professor 1</a>

### Instrutores

- <a href="https://www.linkedin.com/">Nome do professor 2</a>
- <a href="https://www.linkedin.com/">Nome do professor 3</a>
- <a href="https://www.linkedin.com/">Nome do professor 4</a>
- <a href="https://www.linkedin.com/">Nome do professor 5</a>
- <a href="https://www.linkedin.com/">Nome do professor 6</a>

## 📝 Descrição

Aplicação web centralizada que atua como a Única Fonte da Verdade (SSOT) da Pulse Mais — organização sem fins lucrativos que forma jovens de baixa renda para carreiras em tecnologia. A plataforma consolida perfis de alunos, registros de jornada, indicadores de impacto e um portal de acesso restrito ao próprio jovem, eliminando a fragmentação de dados em planilhas e WhatsApp.

## 📝 Link de demonstração

_Coloque aqui o link para o vídeo de demonstração do projeto_

## 📁 Estrutura de pastas

Dentre os arquivos e pastas presentes na raiz do projeto, definem-se:

- <b>assets</b>: aqui estão os arquivos relacionados a elementos não-estruturados deste repositório, como imagens.

- <b>documentos</b>: aqui estão todos os documentos do projeto, como o Web Application Document (WAD) e o arquivo `migration.sql` com a estrutura do banco de dados.

- <b>src</b>: Todo o código fonte criado para o desenvolvimento do projeto de aplicação web.
  - `app.ts` — configuração do Express (rotas e middlewares)
  - `server.ts` — ponto de entrada que sobe o servidor
  - `db/` — conexão com o banco de dados Supabase
  - `controllers/` — recebem as requisições HTTP
  - `services/` — regras de negócio do sistema
  - `repositories/` — consultas SQL no banco de dados
  - `models/` — tipos e interfaces TypeScript das entidades
  - `routes/` — definição de URLs e métodos HTTP
  - `middlewares/` — tratamento global de erros
  - `helpers/` — funções auxiliares reutilizáveis
  - `errors/` — classes de erros customizados

- <b>README.md</b>: arquivo que serve como guia introdutório e explicação geral sobre o projeto (o mesmo arquivo que você está lendo agora).

## 💻 Configuração para desenvolvimento e execução do código

Aqui encontram-se todas as instruções necessárias para configurar o ambiente de desenvolvimento e rodar o projeto na sua máquina.

### Pré-requisitos

Antes de começar, verifique se você tem instalado:

- **Node.js** versão 18 ou superior → [nodejs.org](https://nodejs.org/)
  - Para verificar: abra o terminal e digite `node -v`
- **Git** → [git-scm.com](https://git-scm.com/)
  - Para verificar: `git -v`
- **VSCode** (recomendado) → [code.visualstudio.com](https://code.visualstudio.com/)

---

### Passo a passo

**1. Clone o repositório**

Abra o terminal e rode:

```sh
git clone [URL DO REPOSITÓRIO NO GITLAB]
cd g01
```

> Substitua `[URL DO REPOSITÓRIO NO GITLAB]` pela URL do projeto no GitLab do grupo.

**2. Instale as dependências**

Dentro da pasta do projeto, rode:

```sh
npm install
```

Aguarde terminar. Vai aparecer algo como `added 123 packages`.

**3. Configure o arquivo .env**

O projeto precisa de um arquivo `.env` com as chaves do Supabase. Esse arquivo **não está no GitLab** por segurança — cada pessoa precisa criar o seu a partir do modelo.

Copie o arquivo de modelo:

```sh
# No terminal (Mac/Linux):
cp .env.example .env

# No Windows (PowerShell):
copy .env.example .env
```

Abra o arquivo `.env` recém-criado no VSCode. Ele vai estar assim:

```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=seu_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=seu_service_role_key_aqui
PORT=3000
```

Agora preencha cada valor:

- **`SUPABASE_URL`** — URL do projeto no Supabase. Exemplo: `https://abcdefgh.supabase.co`
- **`SUPABASE_ANON_KEY`** — Chave publica do projeto (anon/publishable)
- **`SUPABASE_SERVICE_ROLE_KEY`** — Chave secreta do projeto (recomendado para testes com escrita)

> Opcional: voce pode usar `SUPABASE_KEY` no lugar de `SUPABASE_ANON_KEY`.

> ⚠️ **Peca os valores para o Bernardo ou Matteus no grupo do WhatsApp.** Nunca suba o arquivo `.env` para o GitLab — ele já está no `.gitignore`.

**Como quem tem acesso ao Supabase encontra as chaves:**

1. Acesse [supabase.com](https://supabase.com) e abra o projeto
2. No menu lateral esquerdo, clique em **Settings** (ícone de engrenagem)
3. Clique em **API Keys**
4. Role a pagina ate a secao **Legacy anon, service_role API keys**
5. Copie a `SUPABASE_URL`, o `anon`/`publishable` (para `SUPABASE_ANON_KEY`) e o `service_role` (para `SUPABASE_SERVICE_ROLE_KEY`)

**4. Suba o servidor**

```sh
npm run dev
```

Se tudo estiver certo, você vai ver no terminal:

```
🚀 Servidor rodando em http://localhost:3000
   Health check: http://localhost:3000/health
```

**5. Verifique se está funcionando**

Com o `npm run dev` rodando (passo 4), abra o navegador e acesse:

- `http://localhost:3000/health` → deve mostrar `{"status":"ok","project":"Pulse Mais G01"}`
- `http://localhost:3000/alunos` → deve mostrar `[]` ou uma lista de alunos
- `http://localhost:3000/docs` → documentação navegável de todos os endpoints da API (mesma página descrita na seção 3.7 do WAD)

Se aparecer qualquer um dos três, está funcionando! ✅

> ⚠️ **Os dois comandos são obrigatórios para visualizar qualquer coisa em `localhost:3000`:**
>
> 1. **`npm install`** (passo 2) — instala todas as dependências do projeto na pasta `node_modules`. Sem isso, o servidor nem sobe (`Cannot find module ...`). Só precisa rodar uma vez após clonar o repositório, ou de novo quando alguém adicionar uma nova dependência.
> 2. **`npm run dev`** (passo 4) — sobe o servidor Express. Precisa ficar rodando em um terminal aberto enquanto você usa as URLs do `localhost:3000`. Se fechar o terminal ou apertar `Ctrl+C`, o servidor para e as URLs ficam inacessíveis — basta rodar `npm run dev` de novo para subir.
>
> Se você baixou o repositório agora ou trocou de branch e algo deu errado ao subir o servidor, rode `npm install` antes de tentar de novo.

---

### Comandos disponíveis

| Comando                 | O que faz                                                                    |
| ----------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`           | Sobe o servidor em modo desenvolvimento (reinicia automaticamente ao salvar) |
| `npm run build`         | Compila o TypeScript para JavaScript                                         |
| `npm test`              | Roda os testes automatizados                                                 |
| `npm run test:watch`    | Roda os testes e fica observando mudanças                                    |
| `npm run test:coverage` | Roda os testes e mostra a cobertura de código                                |

---

### Problemas comuns

**"Cannot find module" ou erro de dependência**  
→ Rode `npm install` novamente.

**Erro de conexao com o banco de dados** (`db: disconnected` no `/health`)  
→ Verifique se o arquivo `.env` existe na raiz da pasta `g01` e se `SUPABASE_URL` e `SUPABASE_ANON_KEY` estao preenchidas corretamente (sem espacos nem aspas extras). Se tiver, confira `SUPABASE_SERVICE_ROLE_KEY`.

**Porta 3000 já em uso**  
→ Mude o valor de `PORT` no `.env` para `3001` ou outro número.

**"tsx: command not found"**  
→ Rode `npm install` novamente.

## 🗃 Histórico de lançamentos

- 0.2.0 - XX/XX/2026
  - Primeira versão funcional do backend (Artefato 8)
- 0.1.0 - XX/XX/2026
  - Estrutura inicial do projeto, modelagem do banco de dados e wireframes

## 📋 Licença/License

```
Alunos inteli (remover essa observação do readme.md após leitura e execução, junto com o link para o tutorial):

1. Siga o tutorial para criação da licença: https://drive.google.com/file/d/1hXWLHUhjBkPVuGqeE2LZKozFntnJZzlx/view
```

<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1"><p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><a property="dct:title" rel="cc:attributionURL" href="https://github.com/Intelihub/Template_M2/">MODELO GIT INTELI</a> by <a rel="cc:attributionURL dct:creator" property="cc:attributionName" href="https://www.yggbrasil.com.br/vr">Inteli, Nome do integrante 1, Nome do integrante 2, Nome do integrante 3, Nome do integrante 4, Nome do integrante 5, Nome do integrante 6, Nome do integrante 7</a> is licensed under <a href="http://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Attribution 4.0 International</a>.</p>
