const repo = require('../repositories/mentoriaRepository');
const {NotFoundError} = require('../errors/AppError');

async function listarMentorias() {
    return repo.findAll();
}

async function buscarMentoria(id) {
    const mentoria = await repo.findById(id);
    if (!mentoria) throw new NotFoundError(`Mentoria com id ${id} não encontrado`);
    return mentoria
}

async function criarMentoria(data) {
    return repo.create(data);
}

async function atualizarMentoria(id, data) {
    const mentoria = await repo.update(id, data);
    if (!mentoria) throw new NotFoundError(`Mentoria com id ${id} não encontrado`)
    return mentoria;
}

async function deletarMentoria(id) {
    const removido = await repo.remove(id);
    if (!removido) throw new NotFoundError(`Mentoria com id ${id} não encontrado`)
} 

module.exports = { listarMentorias, buscarMentoria, criarMentoria, atualizarMentoria, deletarMentoria };