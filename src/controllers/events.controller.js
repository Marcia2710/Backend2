import {
  listEvents,
  getEventById,
  createNewEvent,
  updateExistingEvent,
  changeEventStatus
} from '../services/events.service.js';

export const getEvents = async (req, res) => {
  try {
    const result = await listEvents(req.query);
    res.status(200).json({
      status: 'success',
      ...result
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al obtener eventos'
    });
  }
};

export const getEventDetail = async (req, res) => {
  try {
    const event = await getEventById(req.params.id);
    res.status(200).json({
      status: 'success',
      payload: event
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al obtener el detalle del evento'
    });
  }
};

export const createEvent = async (req, res) => {
  try {
    const event = await createNewEvent(req.body, req.user.id);
    res.status(201).json({
      status: 'success',
      payload: event
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al crear el evento'
    });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const updated = await updateExistingEvent(req.params.id, req.body, req.user);
    res.status(200).json({
      status: 'success',
      payload: updated
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al actualizar el evento'
    });
  }
};

export const updateEventStatus = async (req, res) => {
  try {
    const updated = await changeEventStatus(req.params.id, req.body.status, req.user);
    res.status(200).json({
      status: 'success',
      payload: updated
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      message: error.message || 'Error al cambiar el estado del evento'
    });
  }
};
