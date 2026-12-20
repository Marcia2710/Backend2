import UserModel from '../models/User.js';

export default class UsersDAO {
  async findByEmail(email) {
    return await UserModel.findOne({ email });
  }

  async findById(id) {
    return await UserModel.findById(id).select('-password');
  }

  async findAll() {
    return await UserModel.find().select('-password');
  }

  async create(userData) {
    return await UserModel.create(userData);
  }
}

