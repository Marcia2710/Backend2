import UsersDAO from '../dao/users.dao.js';
import UsersRepository from '../repositories/users.repository.js';

const usersRepository = new UsersRepository(new UsersDAO());

export const listAllUsers = async () => {
  return await usersRepository.getAllUsers();
};
