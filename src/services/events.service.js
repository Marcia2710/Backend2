import { eventsRepository } from '../repositories/index.js';
import EventDTO from '../dto/event.dto.js';
import CustomError from '../utils/CustomError.js';

const VALID_STATUSES = ['draft', 'published', 'cancelled', 'finished'];

export const listEvents = async (query = {}) => {
  const { status, category, location, dateFrom, dateTo, page = 1, limit = 10, sort = 'date' } = query;

  const filter = {};

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      throw CustomError.badRequest(`Estado inválido. Valores permitidos: ${VALID_STATUSES.join(', ')}`);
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
      if (isNaN(parsedFrom.getTime())) throw CustomError.badRequest('Formato de fecha dateFrom inválido');
      filter.date.$gte = parsedFrom;
    }
    if (dateTo) {
      const parsedTo = new Date(dateTo);
      if (isNaN(parsedTo.getTime())) throw CustomError.badRequest('Formato de fecha dateTo inválido');
      filter.date.$lte = parsedTo;
    }
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const sortOrder = {};
  if (String(sort).startsWith('-')) {
    sortOrder[String(sort).slice(1)] = -1;
  } else {
    sortOrder[String(sort)] = 1;
  }

  const { data, total } = await eventsRepository.findEvents({
    filter,
    sort: sortOrder,
    skip,
    limit: limitNum
  });

  return {
    data: data.map((event) => new EventDTO(event)),
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum)
  };
};

export const getEventById = async (eventId) => {
  const event = await eventsRepository.findById(eventId);
  if (!event) {
    throw CustomError.notFound('Evento no encontrado');
  }
  return new EventDTO(event);
};

export const createNewEvent = async (data, organizerId) => {
  const { title, description, category, date, location, capacity, price, status } = data;

  if (!title || !description || !category || !date || !location || capacity === undefined) {
    throw CustomError.badRequest('Faltan campos obligatorios (title, description, category, date, location, capacity)');
  }

  const eventDate = new Date(date);
  if (isNaN(eventDate.getTime())) {
    throw CustomError.badRequest('La fecha del evento no es válida');
  }

  if (eventDate <= new Date()) {
    throw CustomError.badRequest('No se permite crear un evento con fecha pasada');
  }

  const numericCapacity = Number(capacity);
  if (isNaN(numericCapacity) || numericCapacity <= 0) {
    throw CustomError.badRequest('La capacidad debe ser mayor a 0');
  }

  const numericPrice = price !== undefined ? Number(price) : 0;
  if (isNaN(numericPrice) || numericPrice < 0) {
    throw CustomError.badRequest('El precio no puede ser negativo');
  }

  const eventStatus = status || 'published';
  if (!VALID_STATUSES.includes(eventStatus)) {
    throw CustomError.badRequest(`Estado inválido. Valores permitidos: ${VALID_STATUSES.join(', ')}`);
  }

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

  return new EventDTO(created);
};

export const updateExistingEvent = async (eventId, updateData, user) => {
  const event = await eventsRepository.findById(eventId);
  if (!event) {
    throw CustomError.notFound('Evento no encontrado');
  }

  const ownerId = event.organizer?._id ? event.organizer._id.toString() : event.organizer.toString();
  if (user.role !== 'admin' && ownerId !== user.id) {
    throw CustomError.forbidden('No tenés permisos para modificar un evento que no te pertenece');
  }

  if (event.status === 'cancelled') {
    throw CustomError.badRequest('No se puede modificar un evento que ya fue cancelado');
  }

  const allowedUpdates = {};

  if (updateData.title !== undefined) {
    if (!String(updateData.title).trim()) throw CustomError.badRequest('El título no puede estar vacío');
    allowedUpdates.title = String(updateData.title).trim();
  }

  if (updateData.description !== undefined) {
    if (!String(updateData.description).trim()) throw CustomError.badRequest('La descripción no puede estar vacía');
    allowedUpdates.description = String(updateData.description).trim();
  }

  if (updateData.category !== undefined) {
    if (!String(updateData.category).trim()) throw CustomError.badRequest('La categoría no puede estar vacía');
    allowedUpdates.category = String(updateData.category).trim().toLowerCase();
  }

  if (updateData.location !== undefined) {
    if (!String(updateData.location).trim()) throw CustomError.badRequest('La ubicación no puede estar vacía');
    allowedUpdates.location = String(updateData.location).trim();
  }

  if (updateData.date !== undefined) {
    const newDate = new Date(updateData.date);
    if (isNaN(newDate.getTime())) throw CustomError.badRequest('La fecha del evento no es válida');
    if (newDate <= new Date()) throw CustomError.badRequest('No se permite asignar una fecha pasada al evento');
    allowedUpdates.date = newDate;
  }

  if (updateData.capacity !== undefined) {
    const numericCapacity = Number(updateData.capacity);
    if (isNaN(numericCapacity) || numericCapacity <= 0) throw CustomError.badRequest('La capacidad debe ser mayor a 0');
    allowedUpdates.capacity = numericCapacity;
  }

  if (updateData.price !== undefined) {
    const numericPrice = Number(updateData.price);
    if (isNaN(numericPrice) || numericPrice < 0) throw CustomError.badRequest('El precio no puede ser negativo');
    allowedUpdates.price = numericPrice;
  }

  const updated = await eventsRepository.updateEvent(eventId, allowedUpdates);
  return new EventDTO(updated);
};

export const changeEventStatus = async (eventId, newStatus, user) => {
  if (!newStatus || !VALID_STATUSES.includes(newStatus)) {
    throw CustomError.badRequest(`Estado inválido. Valores permitidos: ${VALID_STATUSES.join(', ')}`);
  }

  const event = await eventsRepository.findById(eventId);
  if (!event) {
    throw CustomError.notFound('Evento no encontrado');
  }

  const ownerId = event.organizer?._id ? event.organizer._id.toString() : event.organizer.toString();
  if (user.role !== 'admin' && ownerId !== user.id) {
    throw CustomError.forbidden('No tenés permisos para cambiar el estado de un evento que no te pertenece');
  }

  if (event.status === 'cancelled') {
    throw CustomError.badRequest('No se puede cambiar el estado de un evento cancelado');
  }

  if (newStatus === 'published' && (event.status === 'finished' || event.status === 'cancelled')) {
    throw CustomError.badRequest('No se puede publicar un evento finalizado o cancelado');
  }

  const updated = await eventsRepository.updateEvent(eventId, { status: newStatus });
  return new EventDTO(updated);
};
