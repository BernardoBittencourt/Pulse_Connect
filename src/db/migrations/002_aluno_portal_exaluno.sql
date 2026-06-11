-- Migration 002 — Campos do Portal do Ex-Aluno (RF005 / Fluxo Principal 3)
--
-- Adiciona à tabela `aluno` as colunas editáveis pelo próprio ex-aluno no Portal,
-- além da data de formatura (somente leitura). Todas as colunas são opcionais
-- (NULL) para não impactar registros de alunos já existentes.
--
-- Aplicar no Supabase: SQL Editor → cole este bloco → Run.

ALTER TABLE aluno
  ADD COLUMN IF NOT EXISTS telefone                 VARCHAR(20),
  ADD COLUMN IF NOT EXISTS empresa_atual            VARCHAR(150),
  ADD COLUMN IF NOT EXISTS cargo_atual              VARCHAR(100),
  ADD COLUMN IF NOT EXISTS area_interesse           VARCHAR(100),
  ADD COLUMN IF NOT EXISTS disponibilidade_mentoria BOOLEAN,
  ADD COLUMN IF NOT EXISTS data_formatura           DATE;
