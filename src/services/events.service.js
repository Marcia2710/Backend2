import mongoose from 'mongoose';
import EventsDAO from '../dao/events.dao.js';
import EventsRepository from '../repositories/events.repository.js';

const eventsRepository = new EventsRepository(new EventsDAO());

const VALID_STATUSES = ['draft', 'published', 'cancelled', 'finished'];

export const listEvents = async (query = {}) => {
  const {
    status,
    category,
    location,
    dateFrom,
    dateTo,
    page = 1,
    limit = 10,
    sort = 'date'
  } = query;

  const filter = {};

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      const error = new Error(`Estado inválido. Valores permitidos: ${VALID_STATUSES.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }
    filter.status = status;
  }

  if (category) {
    filter.category = String(category).trim().toLowerCase();
  }

  if (location) {
    filter.location = { $regex: String(location).trim(), $options: 'i' };
  }

  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) {
      const parsedFrom = new Date(dateFrom);
      if (isNaN(parsedFrom.getTime())) {
        const error = new Error('El parámetro dateFrom tiene un formato de fecha inválido');
        error.statusCode = 400;
        throw error;
      }
      filter.date.$gte = parsedFrom;
    }
    if (dateTo) {
      const parsedTo = new Date(dateTo);
      if (isNaN(parsedTo.getTime())) {
        const error = new Error('El parámetro dateTo tiene un formato de fecha inválido');
        error.statusCode = 400;
        throw error;
      }
      filter.date.$lte = parsedTo;
    }
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  // Soporta sort=date, sort=-date, sort=price, sort=-price, etc.
  const sortOrder = {};
  if (String(sort).startsWith('-')) {
    sortOrder[String(sort).slice(1)] = -1;
  } else {
    sortOrder[String(sort)] = 1;
  }

  const { data, total } = await eventsRepository.getEvents({
    filter,
    sort: sortOrder,
    skip,
    limit: limitNum
  });

  const totalPages = Math.ceil(total / limitNum);

  return {
    data,
    page: pageNum,
    limit: limitNum,
    total,
    totalPages
  };
};

export const getEventById = async (eventId) => {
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

  return event;
};

export const createNewEvent = async (data, organizerId) => {
  const { title, description, category, date, location, capacity, price, status } = data;

  if (!title || !description || !category || !date || !location || capacity === undefined) {
    const error = new Error('Faltan campos obligatorios (title, description, category, date, location, capacity)');
    error.statusCode = 400;
    throw error;
  }

  const eventDate = new Date(date);
  if (isNaN(eventDate.getTime())) {
    const error = new Error('La fecha del evento no es válida');
    error.statusCode = 400;
    throw error;
  }

  if (eventDate <= new Date()) {
    const error = new Error('No se permite crear un evento con fecha pasada');
    error.statusCode = 400;
    throw error;
  }

  const numericCapacity = Number(capacity);
  if (isNaN(numericCapacity) || numericCapacity <= 0) {
    const error = new Error('La capacidad debe ser mayor a 0');
    error.statusCode = 400;
    throw error;
  }

  const numericPrice = price !== undefined ? Number(price) : 0;
  if (isNaN(numericPrice) || numericPrice < 0) {
    const error = new Error('El precio no puede ser negativo');
    error.statusCode = 400;
    throw error;
  }

  const eventStatus = status || 'published';
  if (!VALID_STATUSES.includes(eventStatus)) {
    const error = new Error(`Estado inválido. Valores permitidos: ${VALID_STATUSES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  // organizer se asigna exclusivamente desde req.user.id (ignora si viene en el body)
  const created = await eventsRepository.createEvent({
    title: String(title).trim(),
    description: String(description).trim(),
    category: String(category).trim().toLowerCase(),
    date: eventDate,
    location: String(location).trim(),
    capacity: numericCapacity,
    price: numericPrice,
    status: eventStatus,
    organizer: organizerId
  });

  return {
    id: created._id,
    title: created.title,
    description: created.description,
    category: created.category,
    date: created.date,
    location: created.location,
    capacity: created.capacity,
    price: created.price,
    status: created.status,
    organizer: created.organizer
  };
};

export const updateExistingEvent = async (eventId, updateData, user) => {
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
    const error = new Error('No tenés permisos para modificar un evento que no te pertenece');
    error.statusCode = 403;
    throw error;
  }

  if (event.status === 'cancelled') {
    const error = new Error('No se puede modificar un evento que ya fue cancelado');
    error.statusCode = 400;
    throw error;
  }

  const allowedUpdates = {};

  if (updateData.title !== undefined) {
    if (!String(updateData.title).trim()) {
      const error = new Error('El título no puede estar vacío');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.title = String(updateData.title).trim();
  }

  if (updateData.description !== undefined) {
    if (!String(updateData.description).trim()) {
      const error = new Error('La descripción no puede estar vacía');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.description = String(updateData.description).trim();
  }

  if (updateData.category !== undefined) {
    if (!String(updateData.category).trim()) {
      const error = new Error('La categoría no puede estar vacía');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.category = String(updateData.category).trim().toLowerCase();
  }

  if (updateData.location !== undefined) {
    if (!String(updateData.location).trim()) {
      const error = new Error('La ubicación no puede estar vacía');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.location = String(updateData.location).trim();
  }

  if (updateData.date !== undefined) {
    const newDate = new Date(updateData.date);
    if (isNaN(newDate.getTime())) {
      const error = new Error('La fecha del evento no es válida');
      error.statusCode = 400;
      throw error;
    }
    if (newDate <= new Date()) {
      const error = new Error('No se permite asignar una fecha pasada al evento');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.date = newDate;
  }

  if (updateData.capacity !== undefined) {
    const numericCapacity = Number(updateData.capacity);
    if (isNaN(numericCapacity) || numericCapacity <= 0) {
      const error = new Error('La capacidad debe ser mayor a 0');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.capacity = numericCapacity;
  }

  if (updateData.price !== undefined) {
    const numericPrice = Number(updateData.price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      const error = new Error('El precio no puede ser negativo');
      error.statusCode = 400;
      throw error;
    }
    allowedUpdates.price = numericPrice;
  }

  return await eventsRepository.updateEvent(eventId, allowedUpdates);
};

export const changeEventStatus = async (eventId, newStatus, user) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    const error = new Error('ID de evento inválido');
    error.statusCode = 400;
    throw error;
  }

  if (!newStatus || !VALID_STATUSES.includes(newStatus)) {
    const error = new Error(`Estado inválido. Valores permitidos: ${VALID_STATUSES.join(', ')}`);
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
    const error = new Error('No tenés permisos para cambiar el estado de un evento que no te pertenece');
    error.statusCode = 403;
    throw error;
  }

  if (event.status === 'cancelled') {
    const error = new Error('No se puede cambiar el estado de un evento cancelado');
    error.statusCode = 400;
    throw error;
  }

  if (newStatus === 'published' && (event.status === 'finished' || event.status === 'cancelled')) {
    const error = new Error('No se puede publicar un evento finalizado o cancelado');
    error.statusCode = 400;
    throw error;
  }

  return await eventsRepository.updateEvent(eventId, { status: newStatus });
};
