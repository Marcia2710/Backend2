import { registerUser } from '../services/sessions.service.js';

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
