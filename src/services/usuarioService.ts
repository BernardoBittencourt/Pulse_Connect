import * as repo from '../repositories/usuarioRepository';
import { CreateUsuarioData } from '../repositories/usuarioRepository';
import { NotFoundError, BadRequestError, ConflictError } from '../errors/AppError';

export async function listarUsuarios() {
  return repo.findAll();
}

export async function buscarUsuario(id: number) {
  const usuario = await repo.findById(id);
  if (!usuario) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
  return usuario;
}

export async function criarUsuario(data: CreateUsuarioData) {
  // RN01: CPF deve ser único
  const cpfExistente = await repo.findByCpf(data.cpf);
  if (cpfExistente) {
    throw new ConflictError('CPF já cadastrado no sistema');  // linha 18
  }
  // Email também deve ser único
  const emailExistente = await repo.findByEmail(data.email);
  if (emailExistente) {
    throw new ConflictError('E-mail já cadastrado no sistema');  // linha 23
  }
  return repo.create(data);
}

export async function atualizarUsuario(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  // Verificar CPF único (se estiver sendo alterado)
  if (data.cpf) {
    const cpfExistente = await repo.findByCpf(data.cpf);
    if (cpfExistente && cpfExistente.id_usuario !== id) {
      throw new BadRequestError('CPF já cadastrado no sistema');
    }
  }
  // Verificar email único (se estiver sendo alterado)
  if (data.email) {
    const emailExistente = await repo.findByEmail(data.email);
    if (emailExistente && emailExistente.id_usuario !== id) {
      throw new BadRequestError('E-mail já cadastrado no sistema');
    }
  }
  const usuario = await repo.update(id, data);
  if (!usuario) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
  return usuario;
}

export async function deletarUsuario(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
}
