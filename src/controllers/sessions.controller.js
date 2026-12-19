import { registerUser, loginUser } from '../services/sessions.service.js';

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

export const register = async (req, res) => {
  try {
    const userCreated = await registerUser(req.body);
    res.status(201).json({
      status: 'success',
      payload: userCreated
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error interno del servidor'
    });
  }
};

export const login = async (req, res) => {
  try {
    const token = await loginUser(req.body);
    res
      .cookie('currentUser', token, COOKIE_OPTIONS)
      .status(200)
      .json({
        status: 'success',
        message: 'Login correcto'
      });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error interno del servidor'
    });
  }
};

export const current = (req, res) => {
  res.status(200).json({
    status: 'success',
    payload: req.user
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

