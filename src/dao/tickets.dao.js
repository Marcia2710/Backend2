import TicketModel from '../models/Ticket.js';

export default class TicketsDAO {
  async create(ticketData) {
    return await TicketModel.create(ticketData);
  }

  async findById(id) {
    return await TicketModel.findById(id).populate('event', 'title date location');
  }

  async findByUser(userId) {
    return await TicketModel.find({ user: userId })
      .populate('event', 'title date location')
      .sort({ createdAt: -1 });
  }

  async findByEvent(eventId) {
    return await TicketModel.find({ event: eventId })
      .populate('user', 'first_name last_name email')
      .sort({ createdAt: -1 });
  }

  async findActiveByUserAndEvent(userId, eventId) {
    return await TicketModel.findOne({
      user: userId,
      event: eventId,
      status: { $ne: 'cancelled' }
    });
  }

  async countOccupiedSeats(eventId) {
    const activeTickets = await TicketModel.find({
      event: eventId,
      status: { $ne: 'cancelled' }
    });

    return activeTickets.reduce((acc, ticket) => acc + ticket.quantity, 0);
  }

  async updateById(id, updateData) {
    return await TicketModel.findByIdAndUpdate(id, updateData, { new: true });
  }
}
