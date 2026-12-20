export default class TicketsRepository {
  constructor(dao) {
    this.dao = dao;
  }

  async createTicket(data) {
    return await this.dao.create(data);
  }

  async getTicketById(id) {
    return await this.dao.findById(id);
  }

  async getTicketsByUser(userId) {
    return await this.dao.findByUser(userId);
  }

  async getTicketsByEvent(eventId) {
    return await this.dao.findByEvent(eventId);
  }

  async getActiveUserTicketForEvent(userId, eventId) {
    return await this.dao.findActiveByUserAndEvent(userId, eventId);
  }

  async getOccupiedSeats(eventId) {
    return await this.dao.countOccupiedSeats(eventId);
  }

  async updateTicket(id, data) {
    return await this.dao.updateById(id, data);
  }
}
