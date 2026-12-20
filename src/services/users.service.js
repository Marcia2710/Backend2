import { usersRepository } from '../repositories/index.js';
import UserDTO from '../dto/user.dto.js';

export const listAllUsers = async () => {
  const users = await usersRepository.getAllUsers();
  return users.map((user) => new UserDTO(user));
};

