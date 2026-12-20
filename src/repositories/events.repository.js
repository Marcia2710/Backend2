export default class EventsRepository {
  constructor(dao) {
    this.dao = dao;
  }

  async findEvents(options) {
    const [data, total] = await Promise.all([
      this.dao.findAll(options),
      this.dao.count(options.filter)
    ]);
    return { data, total };
  }

  async findById(id) {
    return await this.dao.findById(id);
  }

  async createEvent(eventData) {
    return await this.dao.create(eventData);
  }

  async updateEvent(id, updateData) {
    return await this.dao.updateById(id, updateData);
  }
}


