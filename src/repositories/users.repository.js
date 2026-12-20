export default class UsersRepository {
  constructor(dao) {
    this.dao = dao;
  }

  async getUserByEmail(email) {
    return await this.dao.findByEmail(email);
  }

  async getUserById(id) {
    return await this.dao.findById(id);
  }

  async getAllUsers() {
    return await this.dao.findAll();
  }

  async createUser(userData) {
    return await this.dao.create(userData);
  }
}
