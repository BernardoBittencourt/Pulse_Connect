import request from "supertest";
import { app } from "../app";
import { supabase } from "../db/supabaseClient";

jest.setTimeout(30000);

type UsuarioRow = { id_usuario: number };
type CoordenadorRow = { id_usuario: number };
type MentorRow = {
  id_usuario: number;
  ativo: boolean;
  especialidade: string | null;
};

type CleanupIds = {
  mentors: number[];
  coords: number[];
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
    .select("id_usuario, ativo, especialidade")
    .single();

  if (error) throw error;
  return data as MentorRow;
}

async function cleanup({ mentors, coords, users }: CleanupIds) {
  if (mentors.length > 0) {
    const { error } = await supabase
      .from("mentor")
      .delete()
      .in("id_usuario", mentors);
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
    const created: CleanupIds = { mentors: [], coords: [], users: [] };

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
    const created: CleanupIds = { mentors: [], coords: [], users: [] };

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
    const created: CleanupIds = { mentors: [], coords: [], users: [] };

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
});
