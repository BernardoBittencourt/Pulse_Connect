import request from "supertest";

jest.mock("../repositories/acompanhaRepository");
jest.mock("../repositories/mentorRepository");
jest.mock("../repositories/alunoRepository");

import { app } from "../app";
import * as acompanhaRepo from "../repositories/acompanhaRepository";
import * as mentorRepo from "../repositories/mentorRepository";
import * as alunoRepo from "../repositories/alunoRepository";

const mockedAcompanhaRepo = acompanhaRepo as jest.Mocked<typeof acompanhaRepo>;
const mockedMentorRepo = mentorRepo as jest.Mocked<typeof mentorRepo>;
const mockedAlunoRepo = alunoRepo as jest.Mocked<typeof alunoRepo>;

describe("POST /acompanha (RF012)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("retorna 201 quando dados sao validos", async () => {
    mockedMentorRepo.findByIdIncludeInactive.mockResolvedValue({
      id_usuario: 10,
      tipo_vinculo: "voluntario",
      disponibilidade: "ativo",
      id_coordenador: 1,
    });
    mockedAlunoRepo.findById.mockResolvedValue({
      id_usuario: 20,
      id_mentor: null,
      ativo: true,
    });
    mockedAcompanhaRepo.create.mockResolvedValue({
      id_mentor: 10,
      id_aluno: 20,
      id_programa: 30,
    });

    const res = await request(app).post("/acompanha").send({
      id_mentor: 10,
      id_aluno: 20,
      id_programa: 30,
    });

    expect(res.status).toBe(201);
    expect(mockedAcompanhaRepo.create).toHaveBeenCalledWith({
      id_mentor: 10,
      id_aluno: 20,
      id_programa: 30,
    });
    expect(res.body).toEqual({
      id_mentor: 10,
      id_aluno: 20,
      id_programa: 30,
    });
  });

  it("retorna 404 quando mentor nao existe", async () => {
    mockedMentorRepo.findByIdIncludeInactive.mockResolvedValue(null);

    const res = await request(app).post("/acompanha").send({
      id_mentor: 999,
      id_aluno: 20,
      id_programa: 30,
    });

    expect(res.status).toBe(404);
    expect(mockedAcompanhaRepo.create).not.toHaveBeenCalled();
  });
});
