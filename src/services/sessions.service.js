import { usersRepository } from '../repositories/index.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import UserDTO from '../dto/user.dto.js';
import CustomError from '../utils/CustomError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export const registerUser = async ({ first_name, last_name, email, password }) => {
  if (!first_name || !last_name || !email || !password) {
    throw CustomError.badRequest('Faltan campos obligatorios');
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw CustomError.badRequest('El formato del email es inválido');
  }

  if (String(password).length < MIN_PASSWORD_LENGTH) {
    throw CustomError.badRequest(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  }

  const existingUser = await usersRepository.getUserByEmail(normalizedEmail);
  if (existingUser) {
    throw CustomError.conflict('El email ya está registrado');
  }

  const hashedPassword = await createHash(String(password));

  const newUser = await usersRepository.createUser({
    first_name: String(first_name).trim(),
    last_name: String(last_name).trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user'
  });

  return new UserDTO(newUser);
};

export const validateUserCredentials = async ({ email, password }) => {
  if (!email || !password) {
    throw CustomError.unauthorized('Credenciales inválidas');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await usersRepository.getUserByEmail(normalizedEmail);

  if (!user) {
    throw CustomError.unauthorized('Credenciales inválidas');
  }

  const passwordMatch = await isValidPassword(String(password), user.password);
  if (!passwordMatch) {
    throw CustomError.unauthorized('Credenciales inválidas');
  }

  return UserDTO.current(user);
};
