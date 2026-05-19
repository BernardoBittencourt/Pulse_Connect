const { Router } = require('express');
const { listar, buscar, criar, atualizar, deletar } = require('../controllers/mentoriaController');

const mentoriaRoutes = Router();

mentoriaRoutes.get('/', listar);
mentoriaRoutes.get('/:id', buscar);
mentoriaRoutes.post('/', criar);
mentoriaRoutes.put('/:id', atualizar);
mentoriaRoutes.delete('/:id', deletar);

module.exports = { mentoriaRoutes };
