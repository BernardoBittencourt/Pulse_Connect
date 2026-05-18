const repo = require('../repositories/alunoRepository');
const { NotFoundError } = require('../errors/AppError');

async function listarAlunos() {
  return repo.findAll();
}

async function buscarAluno(id) {
  const aluno = await repo.findById(id);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

async function criarAluno(data) {
  return repo.create(data);
}

async function atualizarAluno(id, data) {
  const aluno = await repo.update(id, data);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

async function deletarAluno(id) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
}

module.exports = { listarAlunos, buscarAluno, criarAluno, atualizarAluno, deletarAluno };
