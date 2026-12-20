import EventModel from '../models/Event.js';

export default class EventsDAO {
  async findAll() {
    return await EventModel.find({ status: 'published' });
  }

  async findById(id) {
    return await EventModel.findById(id);
  }

  async create(eventData) {
    return await EventModel.create(eventData);
  }

  async updateById(id, updateData) {
    return await EventModel.findByIdAndUpdate(id, updateData, { new: true });
  }
}
