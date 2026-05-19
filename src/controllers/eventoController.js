const { asyncHandler } = require('../helpers/asyncHandler');
const svc = require('../services/eventoService')

const listar = asyncHandler(async (_req, res) => {
    const eventos = await svc.listarEventos();
    res.json(eventos);
});

const buscar = asyncHandler(async (req, res) => {
    const evento = await svc.buscarEvento(Number(req.params.id));
    res.json(evento);
});

const criar = asyncHandler(async (req, res) => {
    const evento = await svc.criarEvento(req.body);
    res.status(201).json(evento);
});

const atualizar = asyncHandler(async (req, res) => {
    const evento = await svc.atualizarEvento(Number(req.params.id), req.body);
    res.json(evento);
});

const deletar = asyncHandler(async (req, res) => {
    await svc.deletarEvento(Number(req.params.id));
    res.status(204).send();
})

module.exports = { listar, buscar, criar, atualizar, deletar };