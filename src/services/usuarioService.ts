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
  data: Parameters<typeof repo.update>[1] & {
    area?: string;
    telefone?: string;
    cargo?: string;
    data_admissao?: string;
    cidade_nascimento?: string;
    estado_nascimento?: string;
  }
) {
  const { area, telefone, cargo, data_admissao, cidade_nascimento, estado_nascimento, ...usuarioData } = data as any;

  if (usuarioData.cpf !== undefined && usuarioData.cpf !== '') {
    const cpfExistente = await repo.findByCpf(usuarioData.cpf);
    if (cpfExistente && cpfExistente.id_usuario !== id) {
      throw new BadRequestError('CPF já cadastrado no sistema');
    }
  }
  if (usuarioData.email !== undefined && usuarioData.email !== '') {
    const emailExistente = await repo.findByEmail(usuarioData.email);
    if (emailExistente && emailExistente.id_usuario !== id) {
      throw new BadRequestError('E-mail já cadastrado no sistema');
    }
  }

  if (Object.keys(usuarioData).length > 0) {
    const usuario = await repo.update(id, usuarioData);
    if (!usuario) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
  }

  const coordFields = { area, telefone, cargo, data_admissao, cidade_nascimento, estado_nascimento };
  const coordUpdates = Object.fromEntries(Object.entries(coordFields).filter(([, v]) => v !== undefined));
  if (Object.keys(coordUpdates).length > 0) {
    await repo.updateCoord(id, coordUpdates);
  }

  return repo.findById(id);
}

export async function deletarUsuario(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
}

export async function buscarPorEmail(email: string) {
  return repo.findByEmail(email);
}

export async function loginCoordenador(email: string) {
  const usuario = await repo.findCoordByEmail(email.toLowerCase().trim());
  return usuario;
}

export async function buscarPorCpf(cpf: string) {
  return repo.findByCpf(cpf);
}

// unicidade de CPF/e-mail deve ser verificada pelo serviço chamador antes de invocar esta função
export async function atualizarDadosPessoais(
  id: number,
  data: Parameters<typeof repo.update>[1],
) {
  const atualizado = await repo.update(id, data);
  if (!atualizado) throw new NotFoundError(`Usuário com id ${id} não encontrado`);
  return atualizado;
}
