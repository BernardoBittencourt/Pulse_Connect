# Tarefas do Artefato 8 — Pulse Mais G01

> **Como usar este documento**
> Siga a ordem numérica das tarefas. Cada tarefa lista seus pré-requisitos.
> Para criar um arquivo: abra o VS Code → clique com botão direito na pasta indicada → "New File" → cole o código → salve com Ctrl+S.
> Para modificar um arquivo: abra o arquivo indicado → encontre o trecho marcado → substitua pelo código novo → salve com Ctrl+S.

---

## T8.1 — Verificar se o projeto sobe sem erros em todas as máquinas

**RF coberto:** Base para todo o artefato
**Quem faz:** Todos os integrantes do grupo

**Contexto:**
Antes de qualquer tarefa de código, cada membro precisa garantir que o projeto roda na sua máquina. Isso inclui instalar dependências e configurar o arquivo `.env`.

**Passo a passo:**

1. Clone o repositório ou faça `git pull` para ter a versão mais recente
2. Peça ao colega que tem as chaves do Supabase o arquivo `.env` preenchido e coloque-o na raiz da pasta `g01`
3. Abra o terminal na pasta `g01` e execute:
   ```
   npm install
   ```
4. Após terminar, execute:
   ```
   npm run dev
   ```
5. Abra o navegador em `http://localhost:3000/health`

**Pronto quando (DoD):**
- O terminal mostra `🚀 Servidor rodando em http://localhost:3000`
- O navegador exibe: `{"status":"ok","db":"connected","project":"Pulse Mais G01"}`

**Critério de aceite:**
- Pelo menos 2 membros confirmam que funcionou seguindo apenas este passo a passo

---

## T8.2 — Criar o Repository de Usuário

**RF coberto:** RF001
**Depende de:** T8.1

**Contexto:**
O `usuario` é a tabela base do sistema. Todo aluno, mentor e coordenador precisa de um `usuario` cadastrado primeiro. O Repository é o arquivo que conversa diretamente com o banco de dados.

**Passo a passo:**

1. No VS Code, abra a pasta `src/repositories/`
2. Crie um novo arquivo chamado `usuarioRepository.ts`
3. Cole o código abaixo no arquivo:

```typescript
import { supabase } from '../db/supabaseClient';

export interface Usuario {
  id_usuario: number;
  nome: string;
  email: string;
  senha: string;
  cpf: string;
}

export interface CreateUsuarioData {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
}

export async function findAll(): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('id_usuario', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findByEmail(email: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('email', email)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findByCpf(cpf: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('cpf', cpf)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateUsuarioData): Promise<Usuario> {
  const { data: result, error } = await supabase
    .from('usuario')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Usuario, 'id_usuario'>>
): Promise<Usuario | null> {
  const { data: result, error } = await supabase
    .from('usuario')
    .update(data)
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('usuario')
    .delete({ count: 'exact' })
    .eq('id_usuario', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
```

4. Salve o arquivo (Ctrl+S)

**Pronto quando (DoD):**
- O arquivo `src/repositories/usuarioRepository.ts` existe
- Não há sublinhados vermelhos de erro no VS Code

---

## T8.3 — Criar o Service de Usuário

**RF coberto:** RF001 + RN01 (CPF único)
**Depende de:** T8.2

**Contexto:**
O Service contém as regras de negócio. Aqui validamos que não existem dois usuários com o mesmo CPF (RN01) ou o mesmo e-mail antes de criar um novo.

**Passo a passo:**

1. No VS Code, abra a pasta `src/services/`
2. Crie um novo arquivo chamado `usuarioService.ts`
3. Cole o código abaixo:

```typescript
import * as repo from '../repositories/usuarioRepository';
import { CreateUsuarioData } from '../repositories/usuarioRepository';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export async function listarUsuarios() {
  return repo.findAll();
}

export async function buscarUsuario(id: number) {
  const usuario = await repo.findById(id);
  if (!usuario) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
  return usuario;
}

export async function criarUsuario(data: CreateUsuarioData) {
  const cpfExistente = await repo.findByCpf(data.cpf);
  if (cpfExistente) {
    throw new BadRequestError('CPF já cadastrado no sistema');
  }
  const emailExistente = await repo.findByEmail(data.email);
  if (emailExistente) {
    throw new BadRequestError('E-mail já cadastrado no sistema');
  }
  return repo.create(data);
}

export async function atualizarUsuario(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  const usuario = await repo.update(id, data);
  if (!usuario) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
  return usuario;
}

export async function deletarUsuario(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
}
```

4. Salve o arquivo (Ctrl+S)

**Pronto quando (DoD):**
- O arquivo `src/services/usuarioService.ts` existe
- Não há sublinhados vermelhos de erro no VS Code

---

## T8.4 — Criar o Controller e as Rotas de Usuário

**RF coberto:** RF001
**Depende de:** T8.3

**Contexto:**
O Controller recebe as requisições HTTP e chama o Service. As Rotas definem quais URLs existem. Por fim, registramos a rota no app.ts.

**Passo a passo — Parte A: Controller**

1. Abra a pasta `src/controllers/`
2. Crie o arquivo `usuarioController.ts`
3. Cole o código:

```typescript
import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/usuarioService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const usuarios = await svc.listarUsuarios();
  res.json(usuarios);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await svc.buscarUsuario(Number(req.params.id));
  res.json(usuario);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await svc.criarUsuario(req.body);
  res.status(201).json(usuario);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await svc.atualizarUsuario(Number(req.params.id), req.body);
  res.json(usuario);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarUsuario(Number(req.params.id));
  res.status(204).send();
});
```

4. Salve (Ctrl+S)

**Passo a passo — Parte B: Rotas**

1. Abra a pasta `src/routes/`
2. Crie o arquivo `usuarioRoutes.ts`
3. Cole o código:

```typescript
import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar } from '../controllers/usuarioController';

const usuarioRoutes = Router();

usuarioRoutes.get('/', listar);
usuarioRoutes.get('/:id', buscar);
usuarioRoutes.post('/', criar);
usuarioRoutes.put('/:id', atualizar);
usuarioRoutes.delete('/:id', deletar);

export { usuarioRoutes };
```

4. Salve (Ctrl+S)

**Passo a passo — Parte C: Registrar no app.ts**

1. Abra o arquivo `src/app.ts`
2. Encontre este trecho no início do arquivo:
   ```typescript
   import { alunoRoutes } from './routes/alunoRoutes';
   ```
3. **Adicione** a linha abaixo ANTES dela:
   ```typescript
   import { usuarioRoutes } from './routes/usuarioRoutes';
   ```
4. Encontre este trecho:
   ```typescript
   app.use('/alunos', alunoRoutes);
   ```
5. **Adicione** a linha abaixo ANTES dela:
   ```typescript
   app.use('/usuarios', usuarioRoutes);
   ```
6. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Os três arquivos existem nas pastas corretas
- O `src/app.ts` tem as linhas de import e `app.use` do usuario
- `npm run dev` sobe sem erros

---

## T8.5 — Testar os endpoints de Usuário

**RF coberto:** RF001 + RN01
**Depende de:** T8.4

**Contexto:**
Com o servidor rodando, vamos verificar se os endpoints de Usuário funcionam. Use Postman, Insomnia ou a extensão REST Client do VS Code.

**Testes a realizar:**

**Teste 1 — Criar usuário (deve funcionar):**
```
POST http://localhost:3000/usuarios
Content-Type: application/json

{
  "nome": "João da Silva",
  "email": "joao@teste.com",
  "senha": "senha123",
  "cpf": "12345678901"
}
```
Resultado esperado: Status `201 Created` com os dados do usuário criado.

**Teste 2 — CPF duplicado (RN01):**
```
POST http://localhost:3000/usuarios
Content-Type: application/json

{
  "nome": "Outro Nome",
  "email": "outro@teste.com",
  "senha": "senha456",
  "cpf": "12345678901"
}
```
Resultado esperado: Status `400 Bad Request` com `{ "error": "CPF já cadastrado no sistema" }`.

**Teste 3 — Listar usuários:**
```
GET http://localhost:3000/usuarios
```
Resultado esperado: Status `200` com array contendo o usuário criado.

**Teste 4 — Buscar por ID:**
```
GET http://localhost:3000/usuarios/1
```
Resultado esperado: Status `200` com os dados do usuário.

**Teste 5 — ID inexistente:**
```
GET http://localhost:3000/usuarios/9999
```
Resultado esperado: Status `404 Not Found`.

**Pronto quando (DoD):**
- Todos os 5 testes acima passam com os status corretos
- Os dados aparecem na tabela `usuario` do Supabase (verifique no Table Editor)

---

## T8.6 — Adicionar Regras de Negócio no Repository de Aluno (RN02 — Exclusão Lógica)

**RF coberto:** RF001 + RN02
**Depende de:** T8.1

**Contexto:**
A regra RN02 diz que ao "deletar" um aluno, o sistema não deve apagar o registro — apenas marcar o campo `ativo = false`. Também, o GET /alunos deve retornar apenas alunos ativos por padrão.

**Passo a passo:**

1. Abra o arquivo `src/repositories/alunoRepository.ts`
2. Substitua **todo o conteúdo** do arquivo pelo código abaixo:

```typescript
import { supabase } from '../db/supabaseClient';

export interface Aluno {
  id_usuario: number;
  id_mentor: number | null;
  ativo: boolean;
}

export interface CreateAlunoData {
  id_usuario: number;
  id_mentor?: number | null;
  ativo?: boolean;
}

export async function findAll(): Promise<Aluno[]> {
  const { data, error } = await supabase
    .from('aluno')
    .select('*')
    .eq('ativo', true)
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Aluno | null> {
  const { data, error } = await supabase
    .from('aluno')
    .select('*')
    .eq('id_usuario', id)
    .eq('ativo', true)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateAlunoData): Promise<Aluno> {
  const { data: result, error } = await supabase
    .from('aluno')
    .insert({ ...data, ativo: data.ativo ?? true })
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Aluno, 'id_usuario'>>
): Promise<Aluno | null> {
  const { data: result, error } = await supabase
    .from('aluno')
    .update(data)
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function softDelete(id: number): Promise<boolean> {
  const { data, error } = await supabase
    .from('aluno')
    .update({ ativo: false })
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data !== null;
}
```

3. Salve (Ctrl+S)

**Pronto quando (DoD):**
- O arquivo foi substituído sem erros no VS Code
- A função `softDelete` existe no arquivo

---

## T8.7 — Atualizar o Service de Aluno para usar Exclusão Lógica

**RF coberto:** RF001 + RN02
**Depende de:** T8.6

**Passo a passo:**

1. Abra o arquivo `src/services/alunoService.ts`
2. Substitua **todo o conteúdo** pelo código abaixo:

```typescript
import * as repo from '../repositories/alunoRepository';
import { CreateAlunoData } from '../repositories/alunoRepository';
import { NotFoundError } from '../errors/AppError';

export async function listarAlunos() {
  return repo.findAll();
}

export async function buscarAluno(id: number) {
  const aluno = await repo.findById(id);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

export async function criarAluno(data: CreateAlunoData) {
  return repo.create(data);
}

export async function atualizarAluno(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  const aluno = await repo.update(id, data);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

export async function deletarAluno(id: number) {
  const inativado = await repo.softDelete(id);
  if (!inativado) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
}
```

3. Salve (Ctrl+S)

**Pronto quando (DoD):**
- O arquivo foi salvo sem erros no VS Code

---

## T8.8 — Testar as Regras de Negócio do Aluno

**RF coberto:** RF001 + RN02
**Depende de:** T8.7

**Pré-requisito:** Antes de testar, crie um usuário pelo endpoint de usuarios (T8.5) e anote o `id_usuario` retornado.

**Testes a realizar:**

**Teste 1 — Criar aluno:**
```
POST http://localhost:3000/alunos
Content-Type: application/json

{
  "id_usuario": 1
}
```
Resultado esperado: Status `201` com `{ "id_usuario": 1, "ativo": true, ... }`

**Teste 2 — Listar alunos (deve aparecer):**
```
GET http://localhost:3000/alunos
```
Resultado esperado: Aluno criado aparece na lista.

**Teste 3 — Deletar aluno (exclusão lógica RN02):**
```
DELETE http://localhost:3000/alunos/1
```
Resultado esperado: Status `204 No Content`.

**Teste 4 — Verificar exclusão lógica:**
```
GET http://localhost:3000/alunos
```
Resultado esperado: Aluno **não aparece mais** na lista.

**Verificação no Supabase:** Acesse o Table Editor → tabela `aluno` → o registro deve existir com `ativo = false` (não foi apagado).

**Pronto quando (DoD):**
- Todos os 4 testes passam
- O registro existe no banco com `ativo = false`

---

## T8.9 — Criar o Repository de Mentor

**RF coberto:** RF011 + RN13
**Depende de:** T8.1

**Contexto:**
O `mentor` é um perfil de usuário. A tabela `mentor` tem: `id_usuario` (chave estrangeira para usuario), `tipo_vinculo`, `disponibilidade` e `id_coordenador`.

**Passo a passo:**

1. Abra a pasta `src/repositories/`
2. Crie o arquivo `mentorRepository.ts`
3. Cole o código:

```typescript
import { supabase } from '../db/supabaseClient';

export interface Mentor {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  id_coordenador: number;
}

export interface CreateMentorData {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  id_coordenador: number;
}

export async function findAll(): Promise<Mentor[]> {
  const { data, error } = await supabase
    .from('mentor')
    .select('*')
    .neq('disponibilidade', 'inativo')
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Mentor | null> {
  const { data, error } = await supabase
    .from('mentor')
    .select('*')
    .eq('id_usuario', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findAtivo(id: number): Promise<Mentor | null> {
  const { data, error } = await supabase
    .from('mentor')
    .select('*')
    .eq('id_usuario', id)
    .neq('disponibilidade', 'inativo')
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateMentorData): Promise<Mentor> {
  const { data: result, error } = await supabase
    .from('mentor')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Mentor, 'id_usuario'>>
): Promise<Mentor | null> {
  const { data: result, error } = await supabase
    .from('mentor')
    .update(data)
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function softDelete(id: number): Promise<boolean> {
  const { data, error } = await supabase
    .from('mentor')
    .update({ disponibilidade: 'inativo' })
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data !== null;
}
```

4. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Arquivo `src/repositories/mentorRepository.ts` existe sem erros no VS Code

---

## T8.10 — Criar o Service de Mentor

**RF coberto:** RF011 + RN13
**Depende de:** T8.9

**Passo a passo:**

1. Abra a pasta `src/services/`
2. Crie o arquivo `mentorService.ts`
3. Cole o código:

```typescript
import * as repo from '../repositories/mentorRepository';
import { CreateMentorData } from '../repositories/mentorRepository';
import { NotFoundError } from '../errors/AppError';

export async function listarMentores() {
  return repo.findAll();
}

export async function buscarMentor(id: number) {
  const mentor = await repo.findById(id);
  if (!mentor) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  return mentor;
}

export async function criarMentor(data: CreateMentorData) {
  return repo.create(data);
}

export async function atualizarMentor(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  const mentor = await repo.update(id, data);
  if (!mentor) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  return mentor;
}

export async function inativarMentor(id: number) {
  const inativado = await repo.softDelete(id);
  if (!inativado) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
}
```

4. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Arquivo `src/services/mentorService.ts` existe sem erros no VS Code

---

## T8.11 — Criar o Controller, Rotas e Registrar Mentor no app.ts

**RF coberto:** RF011
**Depende de:** T8.10

**Passo a passo — Parte A: Controller**

1. Abra `src/controllers/`
2. Crie `mentorController.ts`:

```typescript
import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/mentorService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const mentores = await svc.listarMentores();
  res.json(mentores);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const mentor = await svc.buscarMentor(Number(req.params.id));
  res.json(mentor);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const mentor = await svc.criarMentor(req.body);
  res.status(201).json(mentor);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const mentor = await svc.atualizarMentor(Number(req.params.id), req.body);
  res.json(mentor);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.inativarMentor(Number(req.params.id));
  res.status(200).json({ message: 'Mentor inativado com sucesso' });
});
```

**Passo a passo — Parte B: Rotas**

1. Abra `src/routes/`
2. Crie `mentorRoutes.ts`:

```typescript
import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar } from '../controllers/mentorController';

const mentorRoutes = Router();

mentorRoutes.get('/', listar);
mentorRoutes.get('/:id', buscar);
mentorRoutes.post('/', criar);
mentorRoutes.put('/:id', atualizar);
mentorRoutes.delete('/:id', deletar);

export { mentorRoutes };
```

**Passo a passo — Parte C: Registrar no app.ts**

1. Abra `src/app.ts`
2. Adicione o import (junto dos outros imports de rotas):
   ```typescript
   import { mentorRoutes } from './routes/mentorRoutes';
   ```
3. Adicione a rota (junto dos outros `app.use`):
   ```typescript
   app.use('/mentores', mentorRoutes);
   ```
4. Salve tudo (Ctrl+S)

**Atenção:** O arquivo `src/routes/mentoriaRoutes.ts` (mentoria**s**) já existe — não confundir com `mentorRoutes.ts` (mentor**es**).

**Pronto quando (DoD):**
- Os arquivos existem nas pastas corretas
- `npm run dev` sobe sem erros

---

## T8.12 — Testar os endpoints de Mentor

**RF coberto:** RF011 + RN13
**Depende de:** T8.11

**Pré-requisito:** Crie um `usuario` e um `coordenador` antes. Para criar o coordenador, use o SQL Editor do Supabase:
```sql
INSERT INTO coordenador (id_usuario, area) VALUES (1, 'Tecnologia');
```

**Testes a realizar:**

**Teste 1 — Criar mentor:**
```
POST http://localhost:3000/mentores
Content-Type: application/json

{
  "id_usuario": 2,
  "tipo_vinculo": "voluntario",
  "disponibilidade": "disponivel",
  "id_coordenador": 1
}
```
Resultado esperado: Status `201`.

**Teste 2 — Listar mentores:**
```
GET http://localhost:3000/mentores
```
Resultado esperado: Mentor aparece na lista.

**Teste 3 — Inativar mentor (RN13):**
```
DELETE http://localhost:3000/mentores/2
```
Resultado esperado: Status `200` com `{ "message": "Mentor inativado com sucesso" }`.

**Teste 4 — Verificar inativação:**
```
GET http://localhost:3000/mentores
```
Resultado esperado: Mentor **não aparece** na lista. No Supabase, o registro existe com `disponibilidade = 'inativo'`.

**Pronto quando (DoD):**
- Todos os 4 testes passam
- Registro existe no banco com `disponibilidade = 'inativo'`

---

## T8.13 — Criar o Repository de Programa

**RF coberto:** RF002, RF003
**Depende de:** T8.1

**Passo a passo:**

1. Abra `src/repositories/`
2. Crie `programaRepository.ts`:

```typescript
import { supabase } from '../db/supabaseClient';

export interface Programa {
  id_programa: number;
  titulo: string;
  inicio: string;
  fim: string;
  id_indicador: number | null;
  id_atividade: number | null;
}

export interface CreateProgramaData {
  titulo: string;
  inicio: string;
  fim: string;
}

export async function findAll(): Promise<Programa[]> {
  const { data, error } = await supabase
    .from('programa')
    .select('*')
    .order('id_programa');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Programa | null> {
  const { data, error } = await supabase
    .from('programa')
    .select('*')
    .eq('id_programa', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateProgramaData): Promise<Programa> {
  const { data: result, error } = await supabase
    .from('programa')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Programa, 'id_programa'>>
): Promise<Programa | null> {
  const { data: result, error } = await supabase
    .from('programa')
    .update(data)
    .eq('id_programa', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('programa')
    .delete({ count: 'exact' })
    .eq('id_programa', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
```

3. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Arquivo existe sem erros no VS Code

---

## T8.14 — Criar o Service de Programa com Validação de Datas

**RF coberto:** RF002, RF003
**Depende de:** T8.13

**Contexto:**
A data de `fim` do programa deve ser igual ou posterior à data de `inicio`. Se não for, o sistema retorna erro 400.

**Passo a passo:**

1. Abra `src/services/`
2. Crie `programaService.ts`:

```typescript
import * as repo from '../repositories/programaRepository';
import { CreateProgramaData } from '../repositories/programaRepository';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export async function listarProgramas() {
  return repo.findAll();
}

export async function buscarPrograma(id: number) {
  const programa = await repo.findById(id);
  if (!programa) throw new NotFoundError(`Programa com id ${id} não encontrado`);
  return programa;
}

export async function criarPrograma(data: CreateProgramaData) {
  if (new Date(data.fim) < new Date(data.inicio)) {
    throw new BadRequestError('A data de fim deve ser igual ou posterior à data de início');
  }
  return repo.create(data);
}

export async function atualizarPrograma(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  if (data.inicio && data.fim && new Date(data.fim) < new Date(data.inicio)) {
    throw new BadRequestError('A data de fim deve ser igual ou posterior à data de início');
  }
  const programa = await repo.update(id, data);
  if (!programa) throw new NotFoundError(`Programa com id ${id} não encontrado`);
  return programa;
}

export async function deletarPrograma(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Programa com id ${id} não encontrado`);
}
```

3. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Arquivo existe sem erros no VS Code

---

## T8.15 — Criar o Controller, Rotas e Registrar Programa no app.ts

**RF coberto:** RF002
**Depende de:** T8.14

**Passo a passo — Parte A: Controller**

1. Abra `src/controllers/`
2. Crie `programaController.ts`:

```typescript
import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/programaService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const programas = await svc.listarProgramas();
  res.json(programas);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const programa = await svc.buscarPrograma(Number(req.params.id));
  res.json(programa);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const programa = await svc.criarPrograma(req.body);
  res.status(201).json(programa);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const programa = await svc.atualizarPrograma(Number(req.params.id), req.body);
  res.json(programa);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarPrograma(Number(req.params.id));
  res.status(204).send();
});
```

**Passo a passo — Parte B: Rotas**

1. Abra `src/routes/`
2. Crie `programaRoutes.ts`:

```typescript
import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar } from '../controllers/programaController';

const programaRoutes = Router();

programaRoutes.get('/', listar);
programaRoutes.get('/:id', buscar);
programaRoutes.post('/', criar);
programaRoutes.put('/:id', atualizar);
programaRoutes.delete('/:id', deletar);

export { programaRoutes };
```

**Passo a passo — Parte C: Registrar no app.ts**

1. Abra `src/app.ts`
2. Adicione o import:
   ```typescript
   import { programaRoutes } from './routes/programaRoutes';
   ```
3. Adicione a rota:
   ```typescript
   app.use('/programas', programaRoutes);
   ```
4. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Os arquivos existem
- `npm run dev` sobe sem erros

---

## T8.16 — Testar os endpoints de Programa

**RF coberto:** RF002
**Depende de:** T8.15

**Testes a realizar:**

**Teste 1 — Criar programa (deve funcionar):**
```
POST http://localhost:3000/programas
Content-Type: application/json

{
  "titulo": "Programa Tech 2026",
  "inicio": "2026-01-01",
  "fim": "2026-12-31"
}
```
Resultado esperado: Status `201`.

**Teste 2 — Data inválida (fim antes do início):**
```
POST http://localhost:3000/programas
Content-Type: application/json

{
  "titulo": "Programa Inválido",
  "inicio": "2026-12-31",
  "fim": "2026-01-01"
}
```
Resultado esperado: Status `400` com mensagem de erro sobre as datas.

**Teste 3 — Listar programas:**
```
GET http://localhost:3000/programas
```
Resultado esperado: Status `200` com o programa criado.

**Teste 4 — ID inexistente:**
```
DELETE http://localhost:3000/programas/9999
```
Resultado esperado: Status `404`.

**Pronto quando (DoD):**
- Todos os 4 testes passam

---

## T8.17 — Adicionar Validações de Negócio na Mentoria (RN12)

**RF coberto:** RF012 + RN12
**Depende de:** T8.7 e T8.10

**Contexto:**
RN12 diz que toda mentoria precisa de um aluno ativo e um mentor ativo. O Service de mentoria precisa verificar isso antes de criar o registro.

**Passo a passo:**

1. Abra o arquivo `src/services/mentoriaService.ts`
2. Substitua **todo o conteúdo** pelo código abaixo:

```typescript
import * as repo from '../repositories/mentoriaRepository';
import { CreateMentoriaData } from '../repositories/mentoriaRepository';
import { NotFoundError, BadRequestError } from '../errors/AppError';
import { findAtivo as findMentorAtivo } from '../repositories/mentorRepository';
import { findById as findAlunoById } from '../repositories/alunoRepository';

export async function listarMentorias() {
  return repo.findAll();
}

export async function buscarMentoria(id: number) {
  const mentoria = await repo.findById(id);
  if (!mentoria) throw new NotFoundError(`Mentoria com id ${id} não encontrado`);
  return mentoria;
}

export async function criarMentoria(data: CreateMentoriaData & { id_mentor: number; id_aluno: number }) {
  const mentor = await findMentorAtivo(data.id_mentor);
  if (!mentor) {
    throw new BadRequestError('Mentor inativo ou não encontrado');
  }

  const aluno = await findAlunoById(data.id_aluno);
  if (!aluno) {
    throw new NotFoundError('Aluno não encontrado ou inativo');
  }

  return repo.create(data);
}

export async function atualizarMentoria(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  const mentoria = await repo.update(id, data);
  if (!mentoria) throw new NotFoundError(`Mentoria com id ${id} não encontrado`);
  return mentoria;
}

export async function deletarMentoria(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Mentoria com id ${id} não encontrado`);
}
```

3. Salve (Ctrl+S)

**Pronto quando (DoD):**
- Arquivo salvo sem erros no VS Code

---

## T8.18 — Testar as Validações de Mentoria

**RF coberto:** RF012 + RN12
**Depende de:** T8.17

**Pré-requisito:** Ter um aluno ativo (id 1) e um mentor ativo (id 2) criados nos testes anteriores.

**Testes a realizar:**

**Teste 1 — Criar mentoria válida:**
```
POST http://localhost:3000/mentorias
Content-Type: application/json

{
  "formato": "online",
  "tema": "Carreira em TI",
  "duracao": 60,
  "data": "2026-06-15T14:00:00",
  "id_mentor": 2,
  "id_aluno": 1
}
```
Resultado esperado: Status `201`.

**Teste 2 — Mentor inativo (RN12):**
Primeiro inative o mentor: `DELETE http://localhost:3000/mentores/2`

Depois tente criar a mentoria novamente.
Resultado esperado: Status `400` com `{ "error": "Mentor inativo ou não encontrado" }`.

**Teste 3 — Aluno inexistente:**
```
POST http://localhost:3000/mentorias
Content-Type: application/json

{
  "formato": "presencial",
  "tema": "Entrevistas",
  "duracao": 45,
  "data": "2026-06-20T10:00:00",
  "id_mentor": 2,
  "id_aluno": 9999
}
```
Resultado esperado: Status `404`.

**Pronto quando (DoD):**
- Todos os 3 testes passam

---

## T8.19 — Testar o CRUD de Evento

**RF coberto:** RF002
**Depende de:** T8.1

**Contexto:**
O CRUD de Evento já está implementado. Esta tarefa é apenas para testá-lo e confirmar que funciona.

**Testes a realizar:**

**Teste 1 — Criar evento:**
```
POST http://localhost:3000/eventos
Content-Type: application/json

{
  "nome": "Workshop de Empregabilidade",
  "data": "2026-07-10T09:00:00",
  "local": "Auditório Principal"
}
```
Resultado esperado: Status `201`.

**Teste 2 — Listar eventos:**
```
GET http://localhost:3000/eventos
```
Resultado esperado: Status `200` com o evento criado.

**Teste 3 — Atualizar evento:**
```
PUT http://localhost:3000/eventos/1
Content-Type: application/json

{
  "local": "Sala 5 — Online"
}
```
Resultado esperado: Status `200` com dados atualizados.

**Teste 4 — Deletar evento:**
```
DELETE http://localhost:3000/eventos/1
```
Resultado esperado: Status `204`.

**Pronto quando (DoD):**
- Todos os 4 testes passam

---

## T8.20 — Atualizar o README.md com instruções de instalação

**RF coberto:** T8.5 do artefato
**Depende de:** Projeto funcionando localmente

**Contexto:**
O README é o primeiro arquivo que qualquer pessoa lê ao clonar o repositório. Ele precisa ter instruções claras para qualquer membro do grupo conseguir rodar o projeto do zero, sem precisar pedir ajuda.

**Passo a passo:**

1. Abra o arquivo `README.md` na raiz da pasta `g01`
2. Substitua **todo o conteúdo** pelo texto abaixo (ajuste os nomes dos integrantes):

```markdown
# Pulse Mais G01 — Backend

Sistema de gestão de alunos e programas da Pulse Mais.

## Pré-requisitos

Antes de começar, verifique se você tem instalado:
- [Node.js](https://nodejs.org/) versão 18 ou superior
- [Git](https://git-scm.com/)
- Um editor de código (recomendado: [VS Code](https://code.visualstudio.com/))

## Instalação

### 1. Clone o repositório
```
git clone <URL-DO-REPOSITÓRIO>
cd g01
```

### 2. Instale as dependências
```
npm install
```

### 3. Configure o arquivo .env
Copie o arquivo de exemplo e preencha com as chaves do projeto:
```
cp .env.example .env
```

Abra o `.env` e preencha os valores:
- `SUPABASE_URL` — URL do projeto no Supabase
- `SUPABASE_ANON_KEY` — Chave pública (peça a um colega)
- `SUPABASE_SERVICE_ROLE_KEY` — Chave secreta (peça a um colega)

### 4. Suba o servidor
```
npm run dev
```

### 5. Verifique se está funcionando
Abra o navegador em: http://localhost:3000/health

Deve aparecer: `{"status":"ok","db":"connected","project":"Pulse Mais G01"}`

## Comandos disponíveis

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor em modo de desenvolvimento (reinicia ao salvar) |
| `npm run build` | Compila o TypeScript para JavaScript |
| `npm test` | Roda os testes automatizados |

## Endpoints disponíveis

| Método | URL | Descrição |
|---|---|---|
| GET | /health | Verifica se o servidor e banco estão ok |
| GET/POST | /usuarios | Lista e cadastra usuários |
| GET/PUT/DELETE | /usuarios/:id | Busca, atualiza e remove usuário |
| GET/POST | /alunos | Lista e cadastra alunos |
| GET/PUT/DELETE | /alunos/:id | Busca, atualiza e inativa aluno |
| GET/POST | /mentores | Lista e cadastra mentores |
| GET/PUT/DELETE | /mentores/:id | Busca, atualiza e inativa mentor |
| GET/POST | /programas | Lista e cadastra programas |
| GET/PUT/DELETE | /programas/:id | Busca, atualiza e remove programa |
| GET/POST | /eventos | Lista e cadastra eventos |
| GET/PUT/DELETE | /eventos/:id | Busca, atualiza e remove evento |
| GET/POST | /mentorias | Lista e cadastra mentorias |
| GET/PUT/DELETE | /mentorias/:id | Busca, atualiza e remove mentoria |
```

3. Salve (Ctrl+S)

**Pronto quando (DoD):**
- O README tem todas as seções: Pré-requisitos, Instalação, Comandos, Endpoints
- Um colega consegue seguir o README do zero sem pedir ajuda

---

## T8.21 — Testar o projeto em uma segunda máquina

**RF coberto:** T8.5 do artefato
**Depende de:** T8.20

**Contexto:**
O artefato exige que o projeto rode em todas as máquinas do grupo. Esta tarefa confirma isso.

**Passo a passo:**

1. Escolha um colega que ainda não rodou o projeto
2. Ele deve seguir **apenas o README.md** — sem ajuda verbal
3. Ao final, ele acessa `http://localhost:3000/health`

**Pronto quando (DoD):**
- Pelo menos 2 membros confirmam que o projeto rodou seguindo apenas o README
- Nenhuma intervenção extra foi necessária

---

## Resumo das Tarefas

| Tarefa | Descrição | RF | Depende de |
|---|---|---|---|
| T8.1 | Verificar setup em todas as máquinas | Base | — |
| T8.2 | Repository de Usuário | RF001 | T8.1 |
| T8.3 | Service de Usuário (RN01) | RF001 | T8.2 |
| T8.4 | Controller + Rotas de Usuário | RF001 | T8.3 |
| T8.5 | Testar endpoints de Usuário | RF001 | T8.4 |
| T8.6 | Repository de Aluno — exclusão lógica | RF001/RN02 | T8.1 |
| T8.7 | Service de Aluno atualizado | RF001/RN02 | T8.6 |
| T8.8 | Testar regras do Aluno | RF001/RN02 | T8.7 |
| T8.9 | Repository de Mentor | RF011/RN13 | T8.1 |
| T8.10 | Service de Mentor (RN13) | RF011/RN13 | T8.9 |
| T8.11 | Controller + Rotas de Mentor | RF011 | T8.10 |
| T8.12 | Testar endpoints de Mentor | RF011/RN13 | T8.11 |
| T8.13 | Repository de Programa | RF002/RF003 | T8.1 |
| T8.14 | Service de Programa (validação datas) | RF002/RF003 | T8.13 |
| T8.15 | Controller + Rotas de Programa | RF002 | T8.14 |
| T8.16 | Testar endpoints de Programa | RF002 | T8.15 |
| T8.17 | Service de Mentoria com RN12 | RF012/RN12 | T8.7+T8.10 |
| T8.18 | Testar validações de Mentoria | RF012/RN12 | T8.17 |
| T8.19 | Testar CRUD de Evento | RF002 | T8.1 |
| T8.20 | Atualizar README.md | Setup | Todas |
| T8.21 | Testar em segunda máquina | Setup | T8.20 |
