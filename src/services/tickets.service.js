import crypto from 'crypto';
import mongoose from 'mongoose';
import TicketsDAO from '../dao/tickets.dao.js';
import TicketsRepository from '../repositories/tickets.repository.js';
import EventsDAO from '../dao/events.dao.js';
import EventsRepository from '../repositories/events.repository.js';
import UsersDAO from '../dao/users.dao.js';
import UsersRepository from '../repositories/users.repository.js';
import { sendTicketConfirmationEmail } from '../utils/mailer.js';

const ticketsRepository = new TicketsRepository(new TicketsDAO());
const eventsRepository = new EventsRepository(new EventsDAO());
const usersRepository = new UsersRepository(new UsersDAO());

const generateReservationCode = () => {
  return `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

export const enrollInEvent = async (eventId, quantityInput, user) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    const error = new Error('ID de evento inválido');
    error.statusCode = 400;
    throw error;
  }

  const quantity = Number(quantityInput);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    const error = new Error('La cantidad de entradas debe ser un número entero mayor a 0');
    error.statusCode = 400;
    throw error;
  }

  const event = await eventsRepository.getEventById(eventId);
  if (!event) {
    const error = new Error('Evento no encontrado');
    error.statusCode = 404;
    throw error;
  }

  if (event.status !== 'published') {
    const error = new Error(`No es posible inscribirse a un evento en estado "${event.status}"`);
    error.statusCode = 400;
    throw error;
  }

  if (new Date(event.date) <= new Date()) {
    const error = new Error('No es posible inscribirse a un evento que ya ocurrió');
    error.statusCode = 400;
    throw error;
  }

  const existingTicket = await ticketsRepository.getActiveUserTicketForEvent(user.id, eventId);
  if (existingTicket) {
    const error = new Error('Ya tenés una inscripción activa para este evento');
    error.statusCode = 409;
    throw error;
  }

  const occupiedSeats = await ticketsRepository.getOccupiedSeats(eventId);
  const availableSeats = event.capacity - occupiedSeats;

  if (availableSeats < quantity) {
    const error = new Error(
      availableSeats <= 0
        ? 'No quedan cupos disponibles para este evento'
        : `Cupos insuficientes. Solo quedan ${availableSeats} lugar(es) disponible(s)`
    );
    error.statusCode = 400;
    throw error;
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

  return {
    id: newTicket._id,
    user: newTicket.user,
    event: newTicket.event,
    status: newTicket.status,
    quantity: newTicket.quantity,
    reservationCode: newTicket.reservationCode,
    createdAt: newTicket.createdAt
  };
};

export const getMyTickets = async (userId) => {
  return await ticketsRepository.getTicketsByUser(userId);
};

export const getEventTickets = async (eventId, user) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    const error = new Error('ID de evento inválido');
    error.statusCode = 400;
    throw error;
  }

  const event = await eventsRepository.getEventById(eventId);
  if (!event) {
    const error = new Error('Evento no encontrado');
    error.statusCode = 404;
    throw error;
  }

  const ownerId = event.organizer?._id ? event.organizer._id.toString() : event.organizer.toString();
  if (user.role !== 'admin' && ownerId !== user.id) {
    const error = new Error('No tenés permisos para ver las inscripciones de un evento que no te pertenece');
    error.statusCode = 403;
    throw error;
  }

  return await ticketsRepository.getTicketsByEvent(eventId);
};

export const cancelTicket = async (ticketId, user) => {
  if (!mongoose.Types.ObjectId.isValid(ticketId)) {
    const error = new Error('ID de ticket inválido');
    error.statusCode = 400;
    throw error;
  }

  const ticket = await ticketsRepository.getTicketById(ticketId);
  if (!ticket) {
    const error = new Error('Ticket no encontrado');
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== 'admin' && ticket.user.toString() !== user.id) {
    const error = new Error('No tenés permisos para cancelar un ticket que no te pertenece');
    error.statusCode = 403;
    throw error;
  }

  if (ticket.status === 'cancelled') {
    const error = new Error('Este ticket ya se encuentra cancelado');
    error.statusCode = 400;
    throw error;
  }

  return await ticketsRepository.updateTicket(ticketId, {
    status: 'cancelled',
    cancelledAt: new Date()
  });
};
