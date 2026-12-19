import UsersDAO from '../dao/users.dao.js';
import UsersRepository from '../repositories/users.repository.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import { generateToken } from '../utils/jwt.js';

const usersRepository = new UsersRepository(new UsersDAO());

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export const registerUser = async ({ first_name, last_name, email, password }) => {
  if (!first_name || !last_name || !email || !password) {
    const error = new Error('Faltan campos obligatorios');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    const error = new Error('El formato del email es inválido');
    error.statusCode = 400;
    throw error;
  }

  if (String(password).length < MIN_PASSWORD_LENGTH) {
    const error = new Error(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await usersRepository.getUserByEmail(normalizedEmail);
  if (existingUser) {
    const error = new Error('El email ya está registrado');
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await createHash(String(password));

  const newUser = await usersRepository.createUser({
    first_name: String(first_name).trim(),
    last_name: String(last_name).trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user'
  });

  return {
    id: newUser._id,
    first_name: newUser.first_name,
    last_name: newUser.last_name,
    email: newUser.email,
    role: newUser.role
  };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error('Credenciales inválidas');
    error.statusCode = 401;
    throw error;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await usersRepository.getUserByEmail(normalizedEmail);

  if (!user) {
    const error = new Error('Credenciales inválidas');
    error.statusCode = 401;
    throw error;
  }

  const passwordMatch = await isValidPassword(String(password), user.password);

  if (!passwordMatch) {
    const error = new Error('Credenciales inválidas');
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken({
    id: user._id.toString(),
    email: user.email,
    role: user.role
  });

  return token;
};

