const { asyncHandler } = require('../helpers/asyncHandler');
const svc = require('../services/mentoriaService')

const listar = asyncHandler(async (_req, res) => {
    const mentorias = await svc.listarMentorias();
    res.json(mentorias);
});

const buscar = asyncHandler(async (req, res) => {
    const mentoria = await svc.buscarMentorias(Number(req.params.id));
    res.json(mentoria);
});

const criar = asyncHandler(async (req, res) => {
    const mentoria = await svc.criarMentoria(req.body);
    res.status(201).json(mentoria);
});

const atualizar = asyncHandler(async (req, res) => {
    const mentoria = await svc.atualizarMentorias(Number(req.params.id), req.body);
    res.json(mentoria);
});

const deletar = asyncHandler(async (req, res) => {
    await svc.deletarMentoria(Number(req.params.id));
    res.status(204).send();
})

module.exports = { listar, buscar, criar, atualizar, deletar };