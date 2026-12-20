export default class TicketDTO {
  constructor(ticket) {
    this.id = ticket._id ? ticket._id.toString() : ticket.id;
    this.status = ticket.status;
    this.quantity = ticket.quantity;
    this.reservationCode = ticket.reservationCode;
    this.createdAt = ticket.createdAt;
    this.cancelledAt = ticket.cancelledAt || null;

    this.user =
      ticket.user && typeof ticket.user === 'object' && ticket.user.email
        ? {
            id: ticket.user._id.toString(),
            first_name: ticket.user.first_name,
            last_name: ticket.user.last_name,
            email: ticket.user.email
          }
        : ticket.user?.toString();

    this.event =
      ticket.event && typeof ticket.event === 'object' && ticket.event.title
        ? {
            id: ticket.event._id.toString(),
            title: ticket.event.title,
            date: ticket.event.date,
            location: ticket.event.location
          }
        : ticket.event?.toString();
  }
}
