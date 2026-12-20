import { generateToken } from '../utils/jwt.js';
import UserDTO from '../dto/user.dto.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 3600000,
  secure: process.env.NODE_ENV === 'production'
};

export const getSessionStatus = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Módulo de sesiones inicializado'
  });
};

export const register = (req, res) => {
  res.status(201).json({
    status: 'success',
    payload: req.user
  });
};

export const login = (req, res) => {
  const userPayload = UserDTO.current(req.user);
  const token = generateToken(userPayload);

  res
    .cookie('currentUser', token, COOKIE_OPTIONS)
    .status(200)
    .json({
      status: 'success',
      message: 'Login correcto'
    });
};

export const current = (req, res) => {
  res.status(200).json({
    status: 'success',
    payload: UserDTO.current(req.user)
  });
};

export const logout = (req, res) => {
  res
    .clearCookie('currentUser', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    })
    .status(200)
    .json({
      status: 'success',
      message: 'Sesión cerrada'
    });
};

