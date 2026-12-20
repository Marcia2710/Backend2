import EventModel from '../models/Event.js';

export default class EventsDAO {
  async findAll({ filter = {}, sort = { date: 1 }, skip = 0, limit = 10 }) {
    return await EventModel.find(filter)
      .populate('organizer', 'first_name last_name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  async count(filter = {}) {
    return await EventModel.countDocuments(filter);
  }

  async findById(id) {
    return await EventModel.findById(id).populate('organizer', 'first_name last_name email');
  }

  async create(eventData) {
    return await EventModel.create(eventData);
  }

  async updateById(id, updateData) {
    return await EventModel.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('organizer', 'first_name last_name email');
  }
}

