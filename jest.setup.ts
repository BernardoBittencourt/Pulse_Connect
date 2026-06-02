/**
 * Setup global do Jest — roda uma vez antes de qualquer arquivo de teste.
 *
 * Garante um ambiente de execução deterministico para testes unitarios:
 *
 *   1. Forca o timezone do processo em UTC, eliminando variacao entre
 *      maquinas de desenvolvedores em fusos diferentes (e CI runners).
 *   2. Preenche variaveis de ambiente do Supabase com valores placeholder
 *      caso nao estejam definidas, evitando que modulos que carregam o
 *      supabaseClient (src/db/supabaseClient.ts) quebrem ja na importacao
 *      por falta de credenciais.
 *
 * Importante:
 *   - Estes placeholders NAO sao usados para conectar de verdade.
 *   - Testes unitarios devem mockar o supabaseClient via jest.mock(...).
 *   - Testes de integracao (que conectam ao banco real) devem rodar a
 *     parte com configuracao explicita do .env do projeto.
 */

process.env.TZ = 'UTC';

if (!process.env.SUPABASE_URL) {
  process.env.SUPABASE_URL = 'http://localhost:54321';
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
}
if (!process.env.SUPABASE_ANON_KEY) {
  process.env.SUPABASE_ANON_KEY = 'test-anon-key';
}
