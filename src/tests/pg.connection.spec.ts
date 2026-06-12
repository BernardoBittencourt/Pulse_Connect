import { supabase } from "../db/supabaseClient";

jest.setTimeout(20000);

describe("Supabase de testes", () => {
  beforeAll(async () => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error(
        "Defina SUPABASE_SERVICE_ROLE_KEY em .env.test para rodar os testes de integração com Supabase",
      );
    }
  });

  it("deve conectar com o Supabase de teste", async () => {
    const { data, error } = await supabase
      .from("usuario")
      .select("id_usuario")
      .limit(1);

    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);
  });
});
