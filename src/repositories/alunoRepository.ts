import { supabase } from "../db/supabaseClient";

export interface Aluno {
  id_usuario: number;
  id_mentor: number | null;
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
// `data_formatura` NÃO entra aqui: é dado institucional (somente leitura).
export interface UpdateAlunoPortalData {
  telefone?: string;
  empresa_atual?: string | null;
  cargo_atual?: string | null;
  area_interesse?: string | null;
  disponibilidade_mentoria?: boolean | null;
}

export interface CreateAlunoData {
  nome: string;
  email: string;
  cpf: string;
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

export async function create(data: CreateAlunoData): Promise<Aluno> {
  // 1. Criar o usuário primeiro (usando o repo de usuário ou direto via supabase)
  // Nota: Como não temos o service de usuário aqui de forma limpa sem circular, 
  // vamos assumir que o service chamador cuida disso ou fazemos via transação manual.
  // Para manter a simplicidade e seguir o padrão do projeto:
  
  const { data: usuario, error: userError } = await supabase
    .from("usuario")
    .insert({
      nome: data.nome,
      email: data.email,
      cpf: data.cpf,
      senha: "pulse-mais-default", // Senha temporária padrão
      foto_url: data.foto_url
    })
    .select()
    .single();

  if (userError) throw userError;

  // 2. Criar o registro do aluno vinculado
  const { data: result, error } = await supabase
    .from("aluno")
    .insert({
      id_usuario: usuario.id_usuario,
      telefone: data.telefone,
      data_nascimento: data.data_nascimento,
      cidade_nascimento: data.cidade_nascimento,
      estado_nascimento: data.estado_nascimento,
      programa_ingresso: data.programa_ingresso,
      data_ingresso: data.data_ingresso,
      escolaridade: data.escolaridade,
      status_profissional: data.status_profissional,
      observacoes: data.observacoes,
      ativo: true
    })
    .select()
    .single();

  if (error) throw error;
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

// ── Perfil Consolidado (RF004) ──────────────────────────────────────────────

export interface PerfilAluno {
  usuario: { nome: string; email: string; cpf: string };
  programas: { nome: string }[];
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
  const [
    alunoRes,
    programasRes,
    eventosRes,
    avaliacoesRes,
    mentoriasRes,
    historicoRes,
  ] = await Promise.all([
    supabase
      .from("aluno")
      .select("ativo, usuario(nome, email, cpf)")
      .eq("id_usuario", id)
      .single(),
    supabase.from("matricula").select("programa(titulo)").eq("id_aluno", id),
    supabase
      .from("participa_evento")
      .select("evento(nome, data)")
      .eq("id_aluno", id),
    supabase.from("avaliacao").select("*").eq("id_aluno", id),
    supabase
      .from("participa_mentoria")
      .select("mentoria(id_mentoria, realiza(mentor(usuario(nome))))")
      .eq("id_aluno", id),
    supabase
      .from("historico_profissional")
      .select("cargo, empresa, data_inicio, data_fim")
      .eq("id_aluno", id),
  ]);

  if (alunoRes.error && alunoRes.error.code !== "PGRST116")
    throw alunoRes.error;
  if (programasRes.error) throw programasRes.error;
  if (eventosRes.error) throw eventosRes.error;
  if (avaliacoesRes.error) throw avaliacoesRes.error;
  if (mentoriasRes.error) throw mentoriasRes.error;
  if (historicoRes.error) throw historicoRes.error;

  if (!alunoRes.data) return null;
  const aluno = alunoRes.data as any;
  if (!aluno.ativo) return null;

  const programas = (programasRes.data ?? []).map((r: any) => ({
    nome: r.programa?.titulo ?? "",
  }));

  const eventos = (eventosRes.data ?? []).map((r: any) => ({
    nome: r.evento?.nome ?? "",
    data: r.evento?.data ?? "",
  }));

  const avaliacoesRaw = avaliacoesRes.data ?? [];
  const indicadorIds = Array.from(
    new Set(
      avaliacoesRaw.map((item: any) => item.id_indicador).filter(Boolean),
    ),
  );

  const indicadoresById: Record<number, string> = {};
  if (indicadorIds.length > 0) {
    const { data: indicadoresData, error: indicadorError } = await supabase
      .from("indicador")
      .select("id_indicador, nome")
      .in("id_indicador", indicadorIds);

    if (indicadorError) throw indicadorError;
    (indicadoresData ?? []).forEach((item: any) => {
      indicadoresById[item.id_indicador] = item.nome;
    });
  }

  const avaliacoes = avaliacoesRaw.map((r: any) => ({
    nota: r.nota ?? r.valor ?? r.nota_avaliacao ?? null,
    indicador: indicadoresById[r.id_indicador] ?? "",
  }));

  const mentorias = (mentoriasRes.data ?? []).map((r: any) => {
    const mentoria = r.mentoria ?? {};
    const realizaList: any[] = mentoria.realiza ?? [];
    const nomeMentor = realizaList[0]?.mentor?.usuario?.nome ?? "";
    return { id_mentoria: mentoria.id_mentoria, nome_mentor: nomeMentor };
  });

  const historico_profissional = (historicoRes.data ?? []).map((r: any) => ({
    cargo: r.cargo,
    empresa: r.empresa,
    data_inicio: r.data_inicio,
    data_fim: r.data_fim,
  }));

  return {
    usuario: aluno.usuario,
    programas,
    eventos,
    avaliacoes,
    mentorias,
    historico_profissional,
  };
}
