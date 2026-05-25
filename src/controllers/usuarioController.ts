import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/usuarioService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const usuarios = await svc.listarUsuarios();
  res.json(usuarios);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await svc.buscarUsuario(Number(req.params.id));
  res.json(usuario);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await svc.criarUsuario(req.body);
  res.status(201).json(usuario);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await svc.atualizarUsuario(Number(req.params.id), req.body);
  res.json(usuario);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarUsuario(Number(req.params.id));
  res.status(204).send();
});
