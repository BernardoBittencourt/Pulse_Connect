// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Cria e destrói registros reais nas tabelas usuario, coordenador e mentor.
// Falha quando SUPABASE_URL / SUPABASE_KEY não estão no .env.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from "supertest";
import { app } from "../app";
import { supabase } from "../db/supabaseClient";

jest.setTimeout(30000);

type UsuarioRow = { id_usuario: number; nome: string; email: string };
type CoordenadorRow = { id_usuario: number };
type MentorRow = {
  id_usuario: number;
  ativo: boolean;
  especialidade: string | null;
};
type AlunoRow = { id_usuario: number; ativo: boolean };
type ProgramaRow = { id_programa: number };

type CleanupIds = {
  mentors: number[];
  alunos: number[];
  coords: number[];
  programas: number[];
  users: number[];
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
  return {
    id_usuario: (data as { id_usuario: number }).id_usuario,
    nome: payload.nome,
    email: payload.email,
  };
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
    .select("id_usuario, ativo, especialidade")
    .single();

  if (error) throw error;
  return data as MentorRow;
}

async function createAlunoRow(payload: {
  id_usuario: number;
  id_mentor?: number | null;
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
  mentors,
  alunos,
  coords,
  programas,
  users,
}: CleanupIds) {
  if (alunos.length > 0) {
    const { error } = await supabase
      .from("aluno")
      .delete()
      .in("id_usuario", alunos);
    if (error) throw error;
  }

  if (mentors.length > 0) {
    const { error } = await supabase
      .from("mentor")
      .delete()
      .in("id_usuario", mentors);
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

describe("MentorController", () => {
  it("POST /mentores com especialidade retorna 201 e especialidade", async () => {
    const created: CleanupIds = {
      mentors: [],
      alunos: [],
      coords: [],
      programas: [],
      users: [],
    };

    try {
      const mentorUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);

      created.users.push(mentorUser.id_usuario, coordUser.id_usuario);
      created.coords.push(coord.id_usuario);

      const payload = {
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "interno",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Design",
      };

      const response = await request(app).post("/mentores").send(payload);

      created.mentors.push(mentorUser.id_usuario);

      expect(response.status).toBe(201);
      expect(response.body.especialidade).toBe("Design");
      expect(response.body.ativo).toBe(true);
    } finally {
      await cleanup(created);
    }
  });

  it("GET /mentores nao retorna mentores inativos", async () => {
    const created: CleanupIds = {
      mentors: [],
      alunos: [],
      coords: [],
      programas: [],
      users: [],
    };

    try {
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);
      const activeUser = await createUsuario();
      const inactiveUser = await createUsuario();

      created.users.push(
        coordUser.id_usuario,
        activeUser.id_usuario,
        inactiveUser.id_usuario,
      );
      created.coords.push(coord.id_usuario);

      const activeMentor = await createMentorRow({
        id_usuario: activeUser.id_usuario,
        tipo_vinculo: "externo",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Dados",
        ativo: true,
      });

      const inactiveMentor = await createMentorRow({
        id_usuario: inactiveUser.id_usuario,
        tipo_vinculo: "externo",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Produto",
        ativo: false,
      });

      created.mentors.push(activeMentor.id_usuario, inactiveMentor.id_usuario);

      const response = await request(app).get("/mentores");
      expect(response.status).toBe(200);

      const mentores = response.body as MentorRow[];
      const ids = mentores.map((mentor) => mentor.id_usuario);

      expect(ids).toContain(activeMentor.id_usuario);
      expect(ids).not.toContain(inactiveMentor.id_usuario);
    } finally {
      await cleanup(created);
    }
  });

  it("DELETE /mentores/:id retorna 204 e seta ativo = false", async () => {
    const created: CleanupIds = {
      mentors: [],
      alunos: [],
      coords: [],
      programas: [],
      users: [],
    };

    try {
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);
      const mentorUser = await createUsuario();

      created.users.push(coordUser.id_usuario, mentorUser.id_usuario);
      created.coords.push(coord.id_usuario);

      const mentor = await createMentorRow({
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "interno",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Negocios",
        ativo: true,
      });

      created.mentors.push(mentor.id_usuario);

      const response = await request(app).delete(
        `/mentores/${mentor.id_usuario}`,
      );
      expect(response.status).toBe(204);

      const { data, error } = await supabase
        .from("mentor")
        .select("ativo")
        .eq("id_usuario", mentor.id_usuario)
        .single();

      if (error) throw error;
      expect((data as { ativo: boolean }).ativo).toBe(false);
    } finally {
      await cleanup(created);
    }
  });

  it("DELETE /mentores/:id inexistente retorna 404", async () => {
    const response = await request(app).delete("/mentores/-1");
    expect(response.status).toBe(404);
  });

  it("GET /mentores/:id/mentorandos com id valido retorna 200 e lista alunos", async () => {
    const created: CleanupIds = {
      mentors: [],
      alunos: [],
      coords: [],
      programas: [],
      users: [],
    };

    try {
      const mentorUser = await createUsuario();
      const coordUser = await createUsuario();
      const alunoUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);
      const programa = await createProgramaRow();

      created.users.push(
        mentorUser.id_usuario,
        coordUser.id_usuario,
        alunoUser.id_usuario,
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
      created.mentors.push(mentor.id_usuario);

      const aluno = await createAlunoRow({
        id_usuario: alunoUser.id_usuario,
        ativo: true,
      });
      created.alunos.push(aluno.id_usuario);

      await createAcompanhaRow({
        id_mentor: mentor.id_usuario,
        id_aluno: aluno.id_usuario,
        id_programa: programa.id_programa,
      });

      const response = await request(app).get(
        `/mentores/${mentor.id_usuario}/mentorandos`,
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);

      const mentorando = response.body[0];
      expect(mentorando.id_usuario).toBe(aluno.id_usuario);
      expect(mentorando.nome).toBe(alunoUser.nome);
      expect(mentorando.email).toBe(alunoUser.email);
      expect(mentorando.id_programa).toBe(programa.id_programa);
    } finally {
      await cleanup(created);
    }
  });

  it("GET /mentores/:id/mentorandos com id inexistente retorna 404", async () => {
    const response = await request(app).get("/mentores/-1/mentorandos");
    expect(response.status).toBe(404);
  });

  it("GET /mentores/:id/mentorandos com mentor sem mentorandos retorna 200 e []", async () => {
    const created: CleanupIds = {
      mentors: [],
      alunos: [],
      coords: [],
      programas: [],
      users: [],
    };

    try {
      const mentorUser = await createUsuario();
      const coordUser = await createUsuario();
      const coord = await createCoordenador(coordUser.id_usuario);

      created.users.push(mentorUser.id_usuario, coordUser.id_usuario);
      created.coords.push(coord.id_usuario);

      const mentor = await createMentorRow({
        id_usuario: mentorUser.id_usuario,
        tipo_vinculo: "externo",
        disponibilidade: "disponivel",
        id_coordenador: coord.id_usuario,
        especialidade: "Produto",
        ativo: true,
      });
      created.mentors.push(mentor.id_usuario);

      const response = await request(app).get(
        `/mentores/${mentor.id_usuario}/mentorandos`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    } finally {
      await cleanup(created);
    }
  });
});
