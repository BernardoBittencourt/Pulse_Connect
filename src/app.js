const express = require('express');
const { errorHandler } = require('./middlewares/errorHandler');

//Chamar aqui sempre que for conectar uma Route!!
const { alunoRoutes } = require('./routes/alunoRoutes');
const { eventoRoutes } = require('./routes/eventoRoutes');
const { mentoriaRoutes } = require('.routes/mentoriaRoutes');

const app = express();

app.use(express.json());

// Rota de health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', project: 'Pulse Mais G01' });
});

// Rotas da aplicação
app.use('/alunos', alunoRoutes);
app.use('/eventos', eventoRoutes);
app.use('/mentoria', mentoriaRoutes);

// Middleware global de erros (sempre por último)
app.use(errorHandler);

module.exports = { app };
