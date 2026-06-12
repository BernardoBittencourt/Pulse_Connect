import { supabase } from "../db/supabaseClient";

export interface Aluno {
  id_usuario: number;
  ativo: boolean;
  telefone?: string;
  data_nascimento?: string;
  cidade_nascimento?: string;
  estado_nascimento?: string;
  programa_ingresso?: string;
  data_ingresso?: string;
  escolaridade?: string;
  status_profissional?: string;
  observacoes?: string;
  // Campos do Portal do Ex-Aluno (RF005 / Fluxo Principal 3)
  empresa_atual?: string | null;
  cargo_atual?: string | null;
  area_interesse?: string | null;
  disponibilidade_mentoria?: boolean | null;
  data_formatura?: string | null;
}

// Campos do Portal que o próprio aluno/ex-aluno pode editar na tabela `aluno`.
// `data_formatura` NÃO entra aqui: é dado institucional (somente leitura — RN09).
export interface UpdateAlunoPortalData {
  telefone?: string;
  status_profissional?: string;
  empresa_atual?: string | null;
  cargo_atual?: string | null;
  area_interesse?: string | null;
  disponibilidade_mentoria?: boolean | null;
}

export interface CreateAlunoData {
  id_usuario: number;
  telefone?: string;
  data_nascimento?: string;
  cidade_nascimento?: string;
  estado_nascimento?: string;
  programa_ingresso?: string;
  data_ingresso?: string;
  escolaridade?: string;
  status_profissional?: string;
  observacoes?: string;
  foto_url?: string;
}

export interface AlunoComUsuario extends Aluno {
  usuario: {
    nome: string;
    email: string;
    cpf: string;
    foto_url?: string;
  };
}

export interface AlunoFiltros {
  nome?: string;
  cpf?: string;
  email?: string;
  ativo?: boolean;
}

export async function findAll(filtros: AlunoFiltros = {}): Promise<Aluno[]> {
  let query = supabase
    .from("aluno")
    .select("*, usuario(nome, email, cpf)")
    .order("id_usuario");

  if (filtros.ativo !== undefined) {
    query = query.eq("ativo", filtros.ativo);
  } else {
    query = query.eq("ativo", true);
  }

  if (filtros.nome) {
    query = query.ilike("usuario.nome", `%${filtros.nome}%`);
  }
  if (filtros.cpf) {
    query = query.eq("usuario.cpf", filtros.cpf);
  }
  if (filtros.email) {
    query = query.ilike("usuario.email", `%${filtros.email}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function findAllComUsuario(
  filtros: AlunoFiltros = {},
): Promise<AlunoComUsuario[]> {
  // !inner = INNER JOIN com usuario; necessário para que filtros em campos de
  // usuario (nome/cpf/email) eliminem linhas, em vez de virem como null.
  let query = supabase
    .from("aluno")
    .select("*, usuario!inner(nome, email, cpf)")
    .order("id_usuario");

  // 'ativo' mora na própria tabela aluno: filtro direto.
  if (filtros.ativo !== undefined) {
    query = query.eq("ativo", filtros.ativo);
  }

  // nome / cpf / email moram em usuario: usar notação de relação embebida.
  // ilike para busca parcial case-insensitive; eq para match exato em cpf.
  if (filtros.nome) {
    query = query.ilike("usuario.nome", `%${filtros.nome}%`);
  }
  if (filtros.cpf) {
    query = query.eq("usuario.cpf", filtros.cpf);
  }
  if (filtros.email) {
    query = query.ilike("usuario.email", `%${filtros.email}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as AlunoComUsuario[];
}

export async function findById(id: number): Promise<Aluno | null> {
  const { data, error } = await supabase
    .from("aluno")
    .select("*")
    .eq("id_usuario", id)
    .eq("ativo", true)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function findByIdIncludeInactive(
  id: number,
): Promise<Aluno | null> {
  const { data, error } = await supabase
    .from("aluno")
    .select("*")
    .eq("id_usuario", id)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function findByIdComUsuario(
  id: number,
): Promise<AlunoComUsuario | null> {
  const { data, error } = await supabase
    .from("aluno")
    .select("*, usuario(nome, email, cpf)")
    .eq("id_usuario", id)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

// Cria registro de aluno para um usuario ja existente (ex: importacao em lote)
export async function createForExistingUser(idUsuario: number): Promise<Aluno> {
  const { data: result, error } = await supabase
    .from("aluno")
    .insert({ id_usuario: idUsuario, ativo: true })
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function create(data: CreateAlunoData): Promise<Aluno> {
  // 1. Criar o usuário primeiro (usando o repo de usuário ou direto via supabase)
  // Nota: Como não temos o service de usuário aqui de forma limpa sem circular, 
  // vamos assumir que o service chamador cuida disso ou fazemos via transação manual.
  // Para manter a simplicidade e seguir o padrão do projeto:
  
  // foto_url só é inserida quando não-vazia: se a coluna ainda não existir no banco
  // (migration 002 não aplicada), evita erro de coluna desconhecida.
  const usuarioInsert: Record<string, unknown> = {
    nome: data.nome,
    email: data.email,
    cpf: data.cpf,
    senha: "pulse-mais-default",
  };
  if (data.foto_url) usuarioInsert.foto_url = data.foto_url;

  const { data: usuario, error: userError } = await supabase
    .from("usuario")
    .insert(usuarioInsert)
    .select()
    .single();

  if (userError) throw userError;

  // 2. Criar o registro do aluno vinculado.
  // Payload completo — só envia campos não-vazios para evitar PGRST204 se a
  // migration 002 ainda não foi aplicada ao banco (colunas de perfil ausentes).
  const alunoInsert: Record<string, unknown> = { id_usuario: usuario.id_usuario, ativo: true };
  if (data.telefone)            alunoInsert.telefone            = data.telefone;
  if (data.data_nascimento)     alunoInsert.data_nascimento     = data.data_nascimento;
  if (data.cidade_nascimento)   alunoInsert.cidade_nascimento   = data.cidade_nascimento;
  if (data.estado_nascimento)   alunoInsert.estado_nascimento   = data.estado_nascimento;
  if (data.programa_ingresso)   alunoInsert.programa_ingresso   = data.programa_ingresso;
  if (data.data_ingresso)       alunoInsert.data_ingresso       = data.data_ingresso;
  if (data.escolaridade)        alunoInsert.escolaridade        = data.escolaridade;
  if (data.status_profissional) alunoInsert.status_profissional = data.status_profissional;
  if (data.observacoes)         alunoInsert.observacoes         = data.observacoes;

  const { data: result, error } = await supabase
    .from("aluno")
    .insert(alunoInsert)
    .select()
    .single();

  if (error) {
    if (error.code === "PGRST204") {
      // Colunas de perfil não existem ainda (migration 002 pendente).
      // Insere apenas com os campos base; dados de perfil serão preenchidos
      // via edição após a migration ser aplicada.
      const { data: r2, error: e2 } = await supabase
        .from("aluno")
        .insert({ id_usuario: usuario.id_usuario, ativo: true })
        .select()
        .single();
      if (e2) throw e2;
      return r2;
    }
    throw error;
  }
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Aluno, "id_usuario">>,
): Promise<Aluno | null> {
  const { data: result, error } = await supabase
    .from("aluno")
    .update(data)
    .eq("id_usuario", id)
    .eq("ativo", true)
    .select()
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return result ?? null;
}

// Atualiza os campos do Portal na tabela `aluno`. Diferente de `update`, NÃO
// filtra por ativo = true, pois o Portal do Ex-Aluno (RF005) precisa permitir
// que egressos (ativo = false) editem os próprios dados.
export async function updateDadosPortal(
  id: number,
  data: UpdateAlunoPortalData,
): Promise<Aluno | null> {
  const { data: result, error } = await supabase
    .from("aluno")
    .update(data)
    .eq("id_usuario", id)
    .select()
    .single();
  if (error) {
    // PGRST116 = nenhuma linha; PGRST204 = coluna ainda não existe no schema cache
    // (migration 002 ainda não aplicada). Em ambos, não é erro fatal: seguimos
    // sem gravar os campos do Portal, mantendo a atualização dos dados de usuário.
    if (error.code === "PGRST116" || error.code === "PGRST204") return null;
    throw error;
  }
  return result ?? null;
}

// função que inativa um aluno e retorna true se a operação foi bem-sucedida,
// ou false se o aluno não existia (ou já estava inativo).
export async function inactivate(id: number): Promise<boolean> {
  const { data, error } = await supabase
    .from("aluno")
    .update({ ativo: false })
    .eq("id_usuario", id)
    .eq("ativo", true)
    .select()
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data !== null;
}

// ── Conquistas do Ex-Aluno ──────────────────────────────────────────────────

export interface Conquista {
  titulo: string;
  data: string;
  categoria: string;
  descricao: string;
}

export async function findConquistasById(id: number): Promise<Conquista[] | null> {
  const { data: alunoData, error: alunoError } = await supabase
    .from("aluno")
    .select("id_usuario")
    .eq("id_usuario", id)
    .single();
  if (alunoError && alunoError.code !== "PGRST116") throw alunoError;
  if (!alunoData) return null;

  const [eventosRes, certificadosRes, historicoRes] = await Promise.all([
    supabase
      .from("participa_evento")
      .select("evento(nome, data)")
      .eq("id_aluno", id),
    supabase
      .from("matricula")
      .select("programa(titulo, fim)")
      .eq("id_aluno", id)
      .eq("status_conclusao", 1),
    supabase
      .from("historico_profissional")
      .select("cargo, empresa, data_inicio")
      .eq("id_aluno", id),
  ]);

  if (eventosRes.error) throw eventosRes.error;
  if (certificadosRes.error) throw certificadosRes.error;
  if (historicoRes.error) throw historicoRes.error;

  const conquistas: Conquista[] = [];

  for (const row of (eventosRes.data ?? []) as any[]) {
    const ev = row.evento;
    if (!ev) continue;
    conquistas.push({
      titulo: ev.nome,
      data: ev.data ? String(ev.data).slice(0, 10) : "",
      categoria: "Evento",
      descricao: `Participou do evento ${ev.nome}.`,
    });
  }

  for (const row of (certificadosRes.data ?? []) as any[]) {
    const prog = row.programa;
    if (!prog) continue;
    conquistas.push({
      titulo: `Certificado de Conclusão — ${prog.titulo}`,
      data: prog.fim ? String(prog.fim).slice(0, 10) : "",
      categoria: "Certificado",
      descricao: `Concluiu com sucesso o programa ${prog.titulo} da Pulse Mais.`,
    });
  }

  for (const row of (historicoRes.data ?? []) as any[]) {
    if (!row.cargo && !row.empresa) continue;
    const cargo = row.cargo ?? "Cargo não informado";
    const empresa = row.empresa ?? "Empresa não informada";
    conquistas.push({
      titulo: `${cargo} na ${empresa}`,
      data: row.data_inicio ? String(row.data_inicio).slice(0, 10) : "",
      categoria: "Conquista Profissional",
      descricao: `Iniciou como ${cargo} na ${empresa}.`,
    });
  }

  return conquistas;
}

// ── Perfil Consolidado (RF004) ──────────────────────────────────────────────

export interface PerfilAluno {
  id_usuario: number;
  telefone?: string;
  data_nascimento?: string;
  cidade_nascimento?: string;
  estado_nascimento?: string;
  programa_ingresso?: string;
  data_ingresso?: string;
  escolaridade?: string;
  status_profissional?: string;
  observacoes?: string;
  usuario: { nome: string; email: string; cpf: string; foto_url?: string };
  programas: {
    nome: string;
    status_conclusao?: number;
    inicio?: string | null;
    fim?: string | null;
  }[];
  eventos: { nome: string; data: string }[];
  avaliacoes: { nota: number; indicador: string }[];
  mentorias: { id_mentoria: number; nome_mentor: string }[];
  historico_profissional: {
    cargo: string | null;
    empresa: string | null;
    data_inicio: string;
    data_fim: string | null;
  }[];
}

export async function findPerfilById(id: number): Promise<PerfilAluno | null> {
  // Consulta principal — crítica: se falhar, propaga o erro
  // foto_url omitida aqui: coluna pode não existir em bancos criados antes da migration 002.
  // Execute: ALTER TABLE usuario ADD COLUMN IF NOT EXISTS foto_url TEXT;
  const alunoRes = await supabase
    .from("aluno")
    .select("*, usuario(nome, email, cpf)")
    .eq("id_usuario", id)
    .single();

  if (alunoRes.error && alunoRes.error.code !== "PGRST116") throw alunoRes.error;
  if (!alunoRes.data) return null;
  const aluno = alunoRes.data as any;
  if (!aluno.ativo) return null;

  // Consultas de relações em paralelo — erros individuais não derrubam o endpoint
  const [programasRes, eventosRes, avaliacoesRes, mentoriasRes, historicoRes] =
    await Promise.all([
      supabase
        .from("matricula")
        .select("status_conclusao, programa(titulo, inicio, fim)")
        .eq("id_aluno", id),
      supabase
        .from("participa_evento")
        .select("evento(nome, data)")
        .eq("id_aluno", id),
      supabase.from("avaliacao").select("*").eq("id_aluno", id),
      // Join simplificado: evita nesting de 4 níveis que causa erro no PostgREST
      supabase
        .from("participa_mentoria")
        .select("id_mentoria")
        .eq("id_aluno", id),
      supabase
        .from("historico_profissional")
        .select("cargo, empresa, data_inicio, data_fim")
        .eq("id_aluno", id),
    ]);

  const programas = (!programasRes.error && programasRes.data)
    ? programasRes.data.map((r: any) => ({
        nome: r.programa?.titulo ?? "",
        status_conclusao: r.status_conclusao,
        inicio: r.programa?.inicio ?? null,
        fim: r.programa?.fim ?? null,
      }))
    : [];

  const eventos = (!eventosRes.error && eventosRes.data)
    ? eventosRes.data.map((r: any) => ({
        nome: r.evento?.nome ?? "",
        data: r.evento?.data ?? "",
      }))
    : [];

  // Avaliações com lookup de indicador — lookup é não-fatal
  let avaliacoes: { nota: number; indicador: string }[] = [];
  if (!avaliacoesRes.error && avaliacoesRes.data && avaliacoesRes.data.length > 0) {
    const avaliacoesRaw = avaliacoesRes.data;
    const indicadorIds = Array.from(
      new Set(avaliacoesRaw.map((item: any) => item.id_indicador).filter(Boolean)),
    );

    const indicadoresById: Record<number, string> = {};
    if (indicadorIds.length > 0) {
      const { data: indicadoresData } = await supabase
        .from("indicador")
        .select("id_indicador, nome")
        .in("id_indicador", indicadorIds);
      (indicadoresData ?? []).forEach((item: any) => {
        indicadoresById[item.id_indicador] = item.nome;
      });
    }

    avaliacoes = avaliacoesRaw.map((r: any) => ({
      nota: r.nota ?? r.valor ?? r.nota_avaliacao ?? null,
      indicador: indicadoresById[r.id_indicador] ?? "",
    }));
  }

  const mentorias = (!mentoriasRes.error && mentoriasRes.data)
    ? mentoriasRes.data.map((r: any) => ({
        id_mentoria: r.id_mentoria,
        nome_mentor: "",
      }))
    : [];

  const historico_profissional = (!historicoRes.error && historicoRes.data)
    ? historicoRes.data.map((r: any) => ({
        cargo: r.cargo,
        empresa: r.empresa,
        data_inicio: r.data_inicio,
        data_fim: r.data_fim,
      }))
    : [];

  return {
    id_usuario: aluno.id_usuario,
    telefone: aluno.telefone,
    data_nascimento: aluno.data_nascimento,
    cidade_nascimento: aluno.cidade_nascimento,
    estado_nascimento: aluno.estado_nascimento,
    programa_ingresso: aluno.programa_ingresso,
    data_ingresso: aluno.data_ingresso,
    escolaridade: aluno.escolaridade,
    status_profissional: aluno.status_profissional,
    observacoes: aluno.observacoes,
    usuario: aluno.usuario,
    programas,
    eventos,
    avaliacoes,
    mentorias,
    historico_profissional,
  };
}
