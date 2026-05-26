import request from "supertest";

jest.mock("../repositories/mentorRepository");
jest.mock("../repositories/acompanhaRepository");

import { app } from "../app";
import * as mentorRepo from "../repositories/mentorRepository";
import * as acompanhaRepo from "../repositories/acompanhaRepository";

const mockedMentorRepo = mentorRepo as jest.Mocked<typeof mentorRepo>;
const mockedAcompanhaRepo = acompanhaRepo as jest.Mocked<typeof acompanhaRepo>;

describe("GET /mentores/:id/mentorandos (RF013)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("retorna 200 com lista de mentorandos", async () => {
    mockedMentorRepo.findById.mockResolvedValue({
      id_usuario: 10,
      tipo_vinculo: "voluntario",
      disponibilidade: "ativo",
      id_coordenador: 1,
    });
    mockedAcompanhaRepo.findMentorandosByMentor.mockResolvedValue([
      {
        id_usuario: 20,
        nome: "Ana Silva",
        email: "ana@x.com",
        id_programa: 3,
      },
    ]);

    const res = await request(app).get("/mentores/10/mentorandos");

    expect(res.status).toBe(200);
    expect(mockedAcompanhaRepo.findMentorandosByMentor).toHaveBeenCalledWith(
      10,
    );
    expect(res.body).toEqual([
      {
        id_usuario: 20,
        nome: "Ana Silva",
        email: "ana@x.com",
        id_programa: 3,
      },
    ]);
    expect(res.body[0]).toHaveProperty("nome");
    expect(res.body[0]).toHaveProperty("email");
  });

  it("retorna 404 quando mentor nao existe ou esta inativo", async () => {
    mockedMentorRepo.findById.mockResolvedValue(null);

    const res = await request(app).get("/mentores/999/mentorandos");

    expect(res.status).toBe(404);
    expect(mockedAcompanhaRepo.findMentorandosByMentor).not.toHaveBeenCalled();
  });

  it("retorna 200 com array vazio quando mentor nao tem mentorandos", async () => {
    mockedMentorRepo.findById.mockResolvedValue({
      id_usuario: 10,
      tipo_vinculo: "voluntario",
      disponibilidade: "ativo",
      id_coordenador: 1,
    });
    mockedAcompanhaRepo.findMentorandosByMentor.mockResolvedValue([]);

    const res = await request(app).get("/mentores/10/mentorandos");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
