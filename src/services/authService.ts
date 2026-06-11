/**
 * authService.ts
 *
 * Fluxo de autenticação do Pulse Mais:
 *  1. Frontend envia { email, senha } para POST /auth/login
 *  2. Backend valida email na tabela `usuario` (Supabase)
 *  3. Backend compara senha com hash bcrypt armazenado
 *  4. Backend determina o perfil do usuário (aluno | exaluno | mentor | coordenador)
 *     verificando as tabelas `aluno` e `mentor`
 *  5. Backend assina um JWT com os dados do usuário (validade: 7 dias)
 *  6. Frontend armazena o token e o usa em todas as chamadas autenticadas
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from '../db/supabaseClient';
import * as usuarioRepo from '../repositories/usuarioRepository';
import { UnauthorizedError, BadRequestError } from '../errors/AppError';

export type Perfil = 'aluno' | 'exaluno' | 'mentor' | 'coordenador';

export interface AuthPayload {
  id_usuario: number;
  email: string;
  nome: string;
  perfil: Perfil;
}

/** Determina o perfil do usuário consultando as tabelas aluno e mentor. */
async function determinarPerfil(id_usuario: number): Promise<Perfil> {
  const { data: aluno, error: alunoError } = await supabase
    .from('aluno')
    .select('ativo')
    .eq('id_usuario', id_usuario)
    .single();

  // PGRST116 = "no rows returned" — usuário não é aluno, continua verificando
  if (alunoError && alunoError.code !== 'PGRST116') throw alunoError;

  if (aluno !== null) {
    return aluno.ativo ? 'aluno' : 'exaluno';
  }

  const { data: mentor, error: mentorError } = await supabase
    .from('mentor')
    .select('ativo')
    .eq('id_usuario', id_usuario)
    .single();

  if (mentorError && mentorError.code !== 'PGRST116') throw mentorError;

  if (mentor !== null) {
    return 'mentor';
  }

  return 'coordenador';
}

/**
 * Valida as credenciais do usuário e retorna um JWT + dados públicos.
 * Lança UnauthorizedError se as credenciais forem inválidas.
 */
export async function login(
  email: string,
  senha: string,
): Promise<{ token: string; usuario: AuthPayload }> {
  if (!email || !senha) {
    throw new BadRequestError('E-mail e senha são obrigatórios');
  }
  if (senha.length < 6) {
    throw new BadRequestError('A senha deve ter no mínimo 6 caracteres');
  }

  // Usa o repositório em vez de consultar o Supabase diretamente
  const usuario = await usuarioRepo.findByEmail(email.toLowerCase().trim());

  // Mensagem genérica para não revelar se o e-mail existe ou não (segurança)
  if (!usuario) {
    throw new UnauthorizedError('Credenciais inválidas');
  }

  // Tenta bcrypt primeiro (usuários com senha hasheada); fallback para texto puro
  const senhaValida =
    (await bcrypt.compare(senha, usuario.senha)) || senha === usuario.senha;
  if (!senhaValida) {
    throw new UnauthorizedError('Credenciais inválidas');
  }

  const perfil = await determinarPerfil(usuario.id_usuario);

  const payload: AuthPayload = {
    id_usuario: usuario.id_usuario,
    email: usuario.email,
    nome: usuario.nome,
    perfil,
  };

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET não configurado nas variáveis de ambiente');
  }

  const token = jwt.sign(payload, secret, { expiresIn: '7d' });

  return { token, usuario: payload };
}

/**
 * Verifica e decodifica um JWT.
 * Lança UnauthorizedError se o token for inválido ou expirado.
 */
export function verificarToken(token: string): AuthPayload {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET não configurado nas variáveis de ambiente');
  }

  try {
    return jwt.verify(token, secret) as AuthPayload;
  } catch {
    throw new UnauthorizedError('Sessão inválida ou expirada');
  }
}
