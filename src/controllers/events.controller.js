import {
  listEvents,
  getEventById,
  createNewEvent,
  updateExistingEvent,
  changeEventStatus
} from '../services/events.service.js';

export const getEvents = async (req, res, next) => {
  try {
    const result = await listEvents(req.query);
    res.status(200).json({
      status: 'success',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

export const getEventDetail = async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);
    res.status(200).json({
      status: 'success',
      payload: event
    });
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const event = await createNewEvent(req.body, req.user.id);
    res.status(201).json({
      status: 'success',
      payload: event
    });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const updated = await updateExistingEvent(req.params.id, req.body, req.user);
    res.status(200).json({
      status: 'success',
      payload: updated
    });
  } catch (error) {
    next(error);
  }
};

export const updateEventStatus = async (req, res, next) => {
  try {
    const updated = await changeEventStatus(req.params.id, req.body.status, req.user);
    res.status(200).json({
      status: 'success',
      payload: updated
    });
  } catch (error) {
    next(error);
  }
};
