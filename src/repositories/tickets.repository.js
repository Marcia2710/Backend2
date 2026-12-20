export default class TicketsRepository {
  constructor(dao) {
    this.dao = dao;
  }

  async createTicket(data) {
    return await this.dao.create(data);
  }

  async findById(id) {
    return await this.dao.findById(id);
  }

  async findByUser(userId) {
    return await this.dao.findByUser(userId);
  }

  async findByEvent(eventId) {
    return await this.dao.findByEvent(eventId);
  }

  async findActiveByUserAndEvent(userId, eventId) {
    return await this.dao.findActiveByUserAndEvent(userId, eventId);
  }

  async countActiveSeats(eventId) {
    return await this.dao.countOccupiedSeats(eventId);
  }

  async cancelTicket(id) {
    return await this.dao.updateById(id, {
      status: 'cancelled',
      cancelledAt: new Date()
    });
  }
}

