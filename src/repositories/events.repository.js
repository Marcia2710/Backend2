export default class EventsRepository {
  constructor(dao) {
    this.dao = dao;
  }

  async getEvents(options) {
    return await this.dao.findAll(options);
  }

  async getEventById(id) {
    return await this.dao.findById(id);
  }

  async createEvent(eventData) {
    return await this.dao.create(eventData);
  }

  async updateEvent(id, updateData) {
    return await this.dao.updateById(id, updateData);
  }
}

