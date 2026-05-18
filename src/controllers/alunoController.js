const { asyncHandler } = require('../helpers/asyncHandler');
const svc = require('../services/alunoService');

const listar = asyncHandler(async (_req, res) => {
  const alunos = await svc.listarAlunos();
  res.json(alunos);
});

const buscar = asyncHandler(async (req, res) => {
  const aluno = await svc.buscarAluno(Number(req.params.id));
  res.json(aluno);
});

const criar = asyncHandler(async (req, res) => {
  const aluno = await svc.criarAluno(req.body);
  res.status(201).json(aluno);
});

const atualizar = asyncHandler(async (req, res) => {
  const aluno = await svc.atualizarAluno(Number(req.params.id), req.body);
  res.json(aluno);
});

const deletar = asyncHandler(async (req, res) => {
  await svc.deletarAluno(Number(req.params.id));
  res.status(204).send();
});

module.exports = { listar, buscar, criar, atualizar, deletar };
