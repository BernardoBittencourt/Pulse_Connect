const repo = require('../repositories/eventoRepository');
const {NotFoundError} = require('../errors/AppError');

async function listarEventos() {
    return repo.findAll();
}

async function buscarEventos(id) {
    const evento = await repo.findById(id);
    if (!evento) throw new NotFoundError(`Evento com id ${id} não encontrado`);
    return evento
}

async function criarEvento(data) {
    return repo.create(data);
}

async function atualizarEvento(id, data) {
    const evento = await repo.update(id, data);
    if (!evento) throw new NotFoundError(`Evento com id ${id} não encontrado`)
    return evento;
}

async function deletarEvento(id) {
    const removido = await repo.remove(id);
    if (!removido) throw new NotFoundError(`Evento com id ${id} não encontrado`)
} 

module.exports = { listarEventos, buscarEventos, criarEvento, atualizarEvento, deletarEvento };