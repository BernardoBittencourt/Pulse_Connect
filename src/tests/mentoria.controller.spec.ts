import request from "supertest";

jest.mock("../repositories/mentoriaRepository");
jest.mock("../repositories/mentorRepository");
jest.mock("../repositories/alunoRepository");

import { app } from "../app";
import * as mentoriaRepo from "../repositories/mentoriaRepository";
import * as mentorRepo from "../repositories/mentorRepository";
import * as alunoRepo from "../repositories/alunoRepository";

const mockedMentoriaRepo = mentoriaRepo as jest.Mocked<typeof mentoriaRepo>;
const mockedMentorRepo = mentorRepo as jest.Mocked<typeof mentorRepo>;
const mockedAlunoRepo = alunoRepo as jest.Mocked<typeof alunoRepo>;

describe("POST /mentorias (RN12)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("retorna 400 quando mentor esta inativo", async () => {
    mockedMentorRepo.findByIdIncludeInactive.mockResolvedValue({
      id_usuario: 10,
      tipo_vinculo: "voluntario",
      disponibilidade: "inativo",
      id_coordenador: 1,
    });

    const res = await request(app).post("/mentorias").send({
      formato: "online",
      tema: "carreira",
      duracao: 60,
      data: "2026-05-26T10:00:00Z",
      id_mentor: 10,
      id_aluno: 20,
    });

    expect(res.status).toBe(400);
    expect(mockedMentoriaRepo.create).not.toHaveBeenCalled();
  });

  it("retorna 400 quando aluno esta inativo", async () => {
    mockedMentorRepo.findByIdIncludeInactive.mockResolvedValue({
      id_usuario: 10,
      tipo_vinculo: "voluntario",
      disponibilidade: "ativo",
      id_coordenador: 1,
    });
    mockedAlunoRepo.findById.mockResolvedValue({
      id_usuario: 20,
      id_mentor: null,
      ativo: false,
    });

    const res = await request(app).post("/mentorias").send({
      formato: "online",
      tema: "carreira",
      duracao: 60,
      data: "2026-05-26T10:00:00Z",
      id_mentor: 10,
      id_aluno: 20,
    });

    expect(res.status).toBe(400);
    expect(mockedMentoriaRepo.create).not.toHaveBeenCalled();
  });

  it("retorna 201 e cria vinculos em realiza e participa_mentoria", async () => {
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

    mockedMentoriaRepo.create.mockResolvedValue({
      id_mentoria: 99,
      formato: "online",
      tema: "carreira",
      duracao: 60,
      data: "2026-05-26T10:00:00Z",
    });
    mockedMentoriaRepo.createRealiza.mockResolvedValue({
      id_mentor: 10,
      id_mentoria: 99,
    });
    mockedMentoriaRepo.createParticipaMentoria.mockResolvedValue({
      id_aluno: 20,
      id_mentoria: 99,
    });

    const res = await request(app).post("/mentorias").send({
      formato: "online",
      tema: "carreira",
      duracao: 60,
      data: "2026-05-26T10:00:00Z",
      id_mentor: 10,
      id_aluno: 20,
    });

    expect(res.status).toBe(201);
    expect(mockedMentoriaRepo.create).toHaveBeenCalledWith({
      formato: "online",
      tema: "carreira",
      duracao: 60,
      data: "2026-05-26T10:00:00Z",
    });
    expect(mockedMentoriaRepo.createRealiza).toHaveBeenCalledWith({
      id_mentor: 10,
      id_mentoria: 99,
    });
    expect(mockedMentoriaRepo.createParticipaMentoria).toHaveBeenCalledWith({
      id_aluno: 20,
      id_mentoria: 99,
    });
    expect(res.body).toEqual({
      id_mentoria: 99,
      formato: "online",
      tema: "carreira",
      duracao: 60,
      data: "2026-05-26T10:00:00Z",
    });
  });
});
