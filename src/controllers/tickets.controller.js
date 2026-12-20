import {
  enrollInEvent,
  getMyTickets,
  getEventTickets,
  cancelTicket
} from '../services/tickets.service.js';

export const createEventTicket = async (req, res) => {
  try {
    const quantity = req.body?.quantity ?? 1;
    const ticket = await enrollInEvent(req.params.eid, quantity, req.user);
    res.status(201).json({
      status: 'success',
      payload: ticket
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al procesar la inscripción'
    });
  }
};

export const listMyTickets = async (req, res) => {
  try {
    const tickets = await getMyTickets(req.user.id);
    res.status(200).json({
      status: 'success',
      payload: tickets
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al obtener tus tickets'
    });
  }
};

export const listEventTickets = async (req, res) => {
  try {
    const tickets = await getEventTickets(req.params.eid, req.user);
    res.status(200).json({
      status: 'success',
      payload: tickets
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al obtener las inscripciones del evento'
    });
  }
};

export const cancelUserTicket = async (req, res) => {
  try {
    const cancelled = await cancelTicket(req.params.tid, req.user);
    res.status(200).json({
      status: 'success',
      payload: cancelled
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al cancelar el ticket'
    });
  }
};
