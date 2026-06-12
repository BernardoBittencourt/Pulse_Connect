import { supabase } from "../../db/supabaseClient";
import * as usuarioSvc from "../../services/usuarioService";
import * as repo from "../../repositories/usuarioRepository";
import { ConflictError } from "../../errors/AppError";

jest.setTimeout(20000);

describe("Integração — Alunos / Usuário (RN01)", () => {
  beforeAll(() => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error(
        "Defina SUPABASE_SERVICE_ROLE_KEY em .env.test para rodar testes de integração",
      );
    }
  });

  it("RN01 — criar usuário com CPF duplicado deve resultar em ConflictError", async () => {
    const cpf = `99999999${Date.now().toString().slice(-3)}`; // 11 dígitos
    const userData = {
      nome: "Teste Integracao",
      email: `teste-integ-${Date.now()}@exemplo.com`,
      senha: "senha123",
      cpf,
    };

    // garantir criação inicial
    const created = await repo.create(userData);
    expect(created).toBeDefined();

    try {
      // segunda tentativa com CPF igual deve lançar ConflictError
      await expect(
        usuarioSvc.criarUsuario({
          nome: "Outro",
          email: `outra-${Date.now()}@ex.com`,
          senha: "x",
          cpf,
        }),
      ).rejects.toThrow(ConflictError);
    } finally {
      // limpeza: remover usuário criado
      const found = await repo.findByCpf(cpf);
      if (found) await repo.remove(found.id_usuario);
    }
  });
});
