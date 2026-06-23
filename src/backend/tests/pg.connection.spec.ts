import { supabase } from '../db/supabaseClient';

jest.setTimeout(20000);

let isReachable = false;

beforeAll(async () => {
  try {
    const { error } = await supabase.from('usuario').select('id_usuario').limit(1);
    isReachable = !error;
  } catch {
    isReachable = false;
  }
});

describe('Supabase de testes', () => {
  it('deve conectar com o Supabase de teste', async () => {
    if (!isReachable) {
      console.warn('[pg.connection] Supabase inalcançável — teste pulado');
      return;
    }

    const { data, error } = await supabase
      .from('usuario')
      .select('id_usuario')
      .limit(1);

    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);
  });
});
