import {
  enrollInEvent,
  getMyTickets,
  getEventTickets,
  cancelTicket
} from '../services/tickets.service.js';

export const createEventTicket = async (req, res, next) => {
  try {
    const quantity = req.body?.quantity ?? 1;
    const ticket = await enrollInEvent(req.params.eid, quantity, req.user);
    res.status(201).json({
      status: 'success',
      payload: ticket
    });
  } catch (error) {
    next(error);
  }
};

export const listMyTickets = async (req, res, next) => {
  try {
    const tickets = await getMyTickets(req.user.id);
    res.status(200).json({
      status: 'success',
      payload: tickets
    });
  } catch (error) {
    next(error);
  }
};

export const listEventTickets = async (req, res, next) => {
  try {
    const tickets = await getEventTickets(req.params.eid, req.user);
    res.status(200).json({
      status: 'success',
      payload: tickets
    });
  } catch (error) {
    next(error);
  }
};

export const cancelUserTicket = async (req, res, next) => {
  try {
    const cancelled = await cancelTicket(req.params.tid, req.user);
    res.status(200).json({
      status: 'success',
      payload: cancelled
    });
  } catch (error) {
    next(error);
  }
};
