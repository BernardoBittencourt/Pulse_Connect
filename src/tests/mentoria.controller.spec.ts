// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Cria e destrói registros reais nas tabelas usuario, mentor, aluno, mentoria e
// acompanha. Falha quando SUPABASE_URL / SUPABASE_KEY não estão no .env.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from "supertest";
import { app } from "../app";
import { supabase } from "../db/supabaseClient";

jest.setTimeout(30000);

type UsuarioRow = { id_usuario: number };
type CoordenadorRow = { id_usuario: number };
type MentorRow = { id_usuario: number; ativo: boolean };
type AlunoRow = { id_usuario: number; ativo: boolean };
type ProgramaRow = { id_programa: number };

type CleanupIds = {
  mentorias: number[];
  mentores: number[];
  alunos: number[];
  coords: number[];
  users: number[];
  programas: number[];
};

const randomDigits = () =>
  String(Math.floor(10000000000 + Math.random() * 90000000000));
const uniqueSuffix = () => `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

async function createUsuario(): Promise<UsuarioRow> {
  const suffix = uniqueSuffix();
  const payload = {
    nome: `User ${suffix}`,
    email: `user_${suffix}@test.local`,
    senha: "senha_teste",
    cpf: randomDigits(),
  };

  const { data, error } = await supabase
    .from("usuario")
    .insert(payload)
    .select("id_usuario")
    .single();

  if (error) throw error;
  return data as UsuarioRow;
}

async function createCoordenador(idUsuario: number): Promise<CoordenadorRow> {
  const { data, error } = await supabase
    .from("coordenador")
    .insert({ id_usuario: idUsuario, area: "Tecnologia" })
    .select("id_usuario")
    .single();

  if (error) throw error;
  return data as CoordenadorRow;
}

async function createMentorRow(payload: {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  id_coordenador: number;
  especialidade?: string | null;
  ativo?: boolean;
}): Promise<MentorRow> {
  const { data, error } = await supabase
    .from("mentor")
    .insert(payload)
    .select("id_usuario, ativo")
    .single();

  if (error) throw error;
  return data as MentorRow;
}

async function createAlunoRow(payload: {
  id_usuario: number;
  ativo?: boolean;
}): Promise<AlunoRow> {
  const { data, error } = await supabase
    .from("aluno")
    .insert(payload)
    .select("id_usuario, ativo")
    .single();

  if (error) throw error;
  return data as AlunoRow;
}

async function createProgramaRow(): Promise<ProgramaRow> {
  const suffix = uniqueSuffix();
  const payload = {
    titulo: `Programa ${suffix}`,
    inicio: "2024-01-01",
    fim: "2024-12-31",
  };

  const { data, error } = await supabase
    .from("programa")
    .insert(payload)
    .select("id_programa")
    .single();

  if (error) throw error;
  return data as ProgramaRow;
}

async function createAcompanhaRow(payload: {
  id_mentor: number;
  id_aluno: number;
  id_programa: number;
}) {
  const { data, error } = await supabase
    .from("acompanha")
    .insert(payload)
    .select("id_mentor, id_aluno, id_programa")
    .single();
  if (error) throw error;
  return data;
}

async function cleanup({
  mentorias,
  mentores,
  alunos,
  coords,
  users,
  programas,
}: CleanupIds) {
  if (mentorias.length > 0) {
    const { error } = await supabase
      .from("mentoria")
      .delete()
      .in("id_mentoria", mentorias);
    if (error) throw error;
  }

  if (alunos.length > 0) {
    const { error } = await supabase
      .from("aluno")
      .delete()
      .in("id_usuario", alunos);
    if (error) throw error;
  }

  if (mentores.length > 0) {
    const { error } = await supabase
      .from("mentor")
      .delete()
      .in("id_usuario", mentores);
    if (error) throw error;
  }

  if (programas.length > 0) {
    const { error } = await supabase
      .from("programa")
      .delete()
      .in("id_programa", programas);
    if (error) throw error;
  }

  if (coords.length > 0) {
    const { error } = await supabase
      .from("coordenador")
      .delete()
      .in("id_usuario", coords);
    if (error) throw error;
  }

  if (users.length > 0) {
    const { error } = await supabase
      .from("usuario")
      .delete()
      .in("id_usuario", users);
    if (error) throw error;
  }
}

describe("MentoriaController", () => {
  it("POST /mentorias com mentor inativo retorna 400", async () => {
    const created: CleanupIds = {
      mentorias: [],
      mentores: [],
      alunos: [],
      coords: [],
      users: [],
      programas: [],
    };

    try {
      const mentorUser = await createUsuario();
      const alunoUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);

      created.users.push(
        mentorUser.id_usuario,
        alunoUser.id_usuario,
        coordUser.id_usuario,
      );
      created.coords.push(coord.id_usuario);

      const mentor = await createMentorRow({
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "interno",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Design",
        ativo: false,
      });
      created.mentores.push(mentor.id_usuario);

      const aluno = await createAlunoRow({
        id_usuario: alunoUser.id_usuario,
        ativo: true,
      });
      created.alunos.push(aluno.id_usuario);

      const payload = {
        formato: "online",
        tema: "Carreira",
        duracao: 60,
        data: new Date().toISOString(),
        id_mentor: mentor.id_usuario,
        id_aluno: aluno.id_usuario,
      };

      const response = await request(app).post("/mentorias").send(payload);
      expect(response.status).toBe(400);
    } finally {
      await cleanup(created);
    }
  });

  it("POST /mentorias com aluno inativo retorna 400", async () => {
    const created: CleanupIds = {
      mentorias: [],
      mentores: [],
      alunos: [],
      coords: [],
      users: [],
      programas: [],
    };

    try {
      const mentorUser = await createUsuario();
      const alunoUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);

      created.users.push(
        mentorUser.id_usuario,
        alunoUser.id_usuario,
        coordUser.id_usuario,
      );
      created.coords.push(coord.id_usuario);

      const mentor = await createMentorRow({
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "interno",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Dados",
        ativo: true,
      });
      created.mentores.push(mentor.id_usuario);

      const aluno = await createAlunoRow({
        id_usuario: alunoUser.id_usuario,
        ativo: false,
      });
      created.alunos.push(aluno.id_usuario);

      const payload = {
        formato: "presencial",
        tema: "Networking",
        duracao: 45,
        data: new Date().toISOString(),
        id_mentor: mentor.id_usuario,
        id_aluno: aluno.id_usuario,
      };

      const response = await request(app).post("/mentorias").send(payload);
      expect(response.status).toBe(400);
    } finally {
      await cleanup(created);
    }
  });

  it("POST /mentorias com dados validos retorna 201 e cria vinculos", async () => {
    const created: CleanupIds = {
      mentorias: [],
      mentores: [],
      alunos: [],
      coords: [],
      users: [],
      programas: [],
    };

    try {
      const mentorUser = await createUsuario();
      const alunoUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);

      created.users.push(
        mentorUser.id_usuario,
        alunoUser.id_usuario,
        coordUser.id_usuario,
      );
      created.coords.push(coord.id_usuario);

      const mentor = await createMentorRow({
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "externo",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Produto",
        ativo: true,
      });
      created.mentores.push(mentor.id_usuario);

      const aluno = await createAlunoRow({
        id_usuario: alunoUser.id_usuario,
        ativo: true,
      });
      created.alunos.push(aluno.id_usuario);

      // Criar programa e vínculo acompanha (necessário para criarMentoria)
      const programa = await createProgramaRow();
      created.programas.push(programa.id_programa);
      await createAcompanhaRow({
        id_mentor: mentor.id_usuario,
        id_aluno: aluno.id_usuario,
        id_programa: programa.id_programa,
      });

      const payload = {
        formato: "online",
        tema: "Plano de estudos",
        duracao: 60,
        data: new Date().toISOString(),
        id_mentor: mentor.id_usuario,
        id_aluno: aluno.id_usuario,
      };

      const response = await request(app).post("/mentorias").send(payload);
      expect(response.status).toBe(201);
      expect(response.body.id_mentoria).toBeDefined();

      const mentoriaId = response.body.id_mentoria as number;
      created.mentorias.push(mentoriaId);

      const { data: realiza, error: realizaError } = await supabase
        .from("realiza")
        .select("id_mentor, id_mentoria")
        .eq("id_mentor", mentor.id_usuario)
        .eq("id_mentoria", mentoriaId)
        .single();

      if (realizaError) throw realizaError;
      expect(realiza).toBeTruthy();

      const { data: participa, error: participaError } = await supabase
        .from("participa_mentoria")
        .select("id_aluno, id_mentoria")
        .eq("id_aluno", aluno.id_usuario)
        .eq("id_mentoria", mentoriaId)
        .single();

      if (participaError) throw participaError;
      expect(participa).toBeTruthy();
    } finally {
      await cleanup(created);
    }
  });
});

describe("AcompanhaController", () => {
  it("POST /acompanha com dados validos retorna 201", async () => {
    const created: CleanupIds = {
      mentorias: [],
      mentores: [],
      alunos: [],
      coords: [],
      users: [],
      programas: [],
    };

    try {
      const mentorUser = await createUsuario();
      const alunoUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);
      const programa = await createProgramaRow();

      created.users.push(
        mentorUser.id_usuario,
        alunoUser.id_usuario,
        coordUser.id_usuario,
      );
      created.coords.push(coord.id_usuario);
      created.programas.push(programa.id_programa);

      const mentor = await createMentorRow({
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "interno",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Dados",
        ativo: true,
      });
      created.mentores.push(mentor.id_usuario);

      const aluno = await createAlunoRow({
        id_usuario: alunoUser.id_usuario,
        ativo: true,
      });
      created.alunos.push(aluno.id_usuario);

      const payload = {
        id_mentor: mentor.id_usuario,
        id_aluno: aluno.id_usuario,
        id_programa: programa.id_programa,
      };

      const response = await request(app).post("/acompanha").send(payload);
      expect(response.status).toBe(201);

      const { data: vinculo, error: vinculoError } = await supabase
        .from("acompanha")
        .select("id_mentor, id_aluno, id_programa")
        .eq("id_mentor", mentor.id_usuario)
        .eq("id_aluno", aluno.id_usuario)
        .eq("id_programa", programa.id_programa)
        .single();

      if (vinculoError) throw vinculoError;
      expect(vinculo).toBeTruthy();
    } finally {
      await cleanup(created);
    }
  });

  it("POST /acompanha com mentor inexistente retorna 404", async () => {
    const created: CleanupIds = {
      mentorias: [],
      mentores: [],
      alunos: [],
      coords: [],
      users: [],
      programas: [],
    };

    try {
      const alunoUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);
      const programa = await createProgramaRow();

      created.users.push(alunoUser.id_usuario, coordUser.id_usuario);
      created.coords.push(coord.id_usuario);
      created.programas.push(programa.id_programa);

      const aluno = await createAlunoRow({
        id_usuario: alunoUser.id_usuario,
        ativo: true,
      });
      created.alunos.push(aluno.id_usuario);

      const payload = {
        id_mentor: -1,
        id_aluno: aluno.id_usuario,
        id_programa: programa.id_programa,
      };

      const response = await request(app).post("/acompanha").send(payload);
      expect(response.status).toBe(404);
    } finally {
      await cleanup(created);
    }
  });
});
