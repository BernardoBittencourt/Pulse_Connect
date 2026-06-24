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
 * Valida as credenciais do usuário e retorna os dados públicos da sessão.
 * Lança UnauthorizedError se o e-mail não estiver cadastrado.
 */
export async function login(
  email: string,
): Promise<{ usuario: AuthPayload }> {
  if (!email) {
    throw new BadRequestError('E-mail é obrigatório');
  }

  const usuario = await usuarioRepo.findByEmail(email.toLowerCase().trim());

  if (!usuario) {
    throw new UnauthorizedError('E-mail não encontrado');
  }

  const perfil = await determinarPerfil(usuario.id_usuario);

  const payload: AuthPayload = {
    id_usuario: usuario.id_usuario,
    email: usuario.email,
    nome: usuario.nome,
    perfil,
  };

  return { usuario: payload };
}
