const { Router } = require('express');
const { listar, buscar, criar, atualizar, deletar } = require('../controllers/alunoController');

const alunoRoutes = Router();

alunoRoutes.get('/', listar);
alunoRoutes.get('/:id', buscar);
alunoRoutes.post('/', criar);
alunoRoutes.put('/:id', atualizar);
alunoRoutes.delete('/:id', deletar);

module.exports = { alunoRoutes };
