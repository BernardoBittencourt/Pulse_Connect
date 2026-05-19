const { Router } = require('express');
const { listar, buscar, criar, atualizar, deletar } = require('../controllers/eventoController');

const eventoRoutes = Router();

eventoRoutes.get('/', listar);
eventoRoutes.get('/:id', buscar);
eventoRoutes.post('/', criar);
eventoRoutes.put('/:id', atualizar);
eventoRoutes.delete('/:id', deletar);

module.exports = { eventoRoutes };
