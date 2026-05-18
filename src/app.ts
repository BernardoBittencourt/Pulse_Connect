import express from 'express';
import { alunoRoutes } from './routes/alunoRoutes';
import { errorHandler } from './middlewares/errorHandler';

export const app = express();

app.use(express.json());

// Rota de health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', project: 'Pulse Mais G01' });
});

// Rotas da aplicação
app.use('/alunos', alunoRoutes);

// Middleware global de erros (sempre por último)
app.use(errorHandler);
