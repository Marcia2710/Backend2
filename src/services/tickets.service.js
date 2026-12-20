import crypto from 'crypto';
import { ticketsRepository, eventsRepository, usersRepository } from '../repositories/index.js';
import TicketDTO from '../dto/ticket.dto.js';
import CustomError from '../utils/CustomError.js';
import { sendTicketConfirmationEmail } from '../utils/mailer.js';

const generateReservationCode = () => {
  return `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

export const enrollInEvent = async (eventId, quantityInput, user) => {
  const quantity = Number(quantityInput);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw CustomError.badRequest('La cantidad de entradas debe ser un número entero mayor a 0');
  }

  const event = await eventsRepository.findById(eventId);
  if (!event) {
    throw CustomError.notFound('Evento no encontrado');
  }

  if (event.status !== 'published') {
    throw CustomError.badRequest(`No es posible inscribirse a un evento en estado "${event.status}"`);
  }

  if (new Date(event.date) <= new Date()) {
    throw CustomError.badRequest('No es posible inscribirse a un evento que ya ocurrió');
  }

  const existingTicket = await ticketsRepository.findActiveByUserAndEvent(user.id, eventId);
  if (existingTicket) {
    throw CustomError.conflict('Ya tenés una inscripción activa para este evento');
  }

  const occupiedSeats = await ticketsRepository.countActiveSeats(eventId);
  const availableSeats = event.capacity - occupiedSeats;

  if (availableSeats < quantity) {
    throw CustomError.badRequest(
      availableSeats <= 0
        ? 'No quedan cupos disponibles para este evento'
        : `Cupos insuficientes. Solo quedan ${availableSeats} lugar(es) disponible(s)`
    );
  }

  const reservationCode = generateReservationCode();

  const newTicket = await ticketsRepository.createTicket({
    user: user.id,
    event: eventId,
    status: 'confirmed',
    quantity,
    reservationCode
  });

  const fullUser = await usersRepository.getUserById(user.id);
  const userName = fullUser ? `${fullUser.first_name} ${fullUser.last_name}` : user.email;

  try {
    await sendTicketConfirmationEmail({
      to: user.email,
      userName,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: event.location,
      quantity,
      reservationCode
    });
  } catch (mailError) {
    console.error('Error al enviar email de confirmación:', mailError.message);
  }

  return new TicketDTO(newTicket);
};

export const getMyTickets = async (userId) => {
  const tickets = await ticketsRepository.findByUser(userId);
  return tickets.map((ticket) => new TicketDTO(ticket));
};

export const getEventTickets = async (eventId, user) => {
  const event = await eventsRepository.findById(eventId);
  if (!event) {
    throw CustomError.notFound('Evento no encontrado');
  }

  const ownerId = event.organizer?._id ? event.organizer._id.toString() : event.organizer.toString();
  if (user.role !== 'admin' && ownerId !== user.id) {
    throw CustomError.forbidden('No tenés permisos para ver las inscripciones de un evento que no te pertenece');
  }

  const tickets = await ticketsRepository.findByEvent(eventId);
  return tickets.map((ticket) => new TicketDTO(ticket));
};

export const cancelTicket = async (ticketId, user) => {
  const ticket = await ticketsRepository.findById(ticketId);
  if (!ticket) {
    throw CustomError.notFound('Ticket no encontrado');
  }

  const ticketUserId = ticket.user?._id ? ticket.user._id.toString() : ticket.user.toString();
  if (user.role !== 'admin' && ticketUserId !== user.id) {
    throw CustomError.forbidden('No tenés permisos para cancelar un ticket que no te pertenece');
  }

  if (ticket.status === 'cancelled') {
    throw CustomError.badRequest('Este ticket ya se encuentra cancelado');
  }

  const updated = await ticketsRepository.cancelTicket(ticketId);
  return new TicketDTO(updated);
};

