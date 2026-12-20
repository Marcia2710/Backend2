import { listAllUsers } from '../services/users.service.js';

export const getUsers = async (req, res) => {
  try {
    const users = await listAllUsers();
    res.status(200).json({
      status: 'success',
      payload: users
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error al obtener usuarios'
    });
  }
};
