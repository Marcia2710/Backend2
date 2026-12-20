import mongoose from 'mongoose';
import EventsDAO from '../dao/events.dao.js';
import EventsRepository from '../repositories/events.repository.js';

const eventsRepository = new EventsRepository(new EventsDAO());

export const listPublishedEvents = async () => {
  return await eventsRepository.getEvents();
};

export const createNewEvent = async (data, organizerId) => {
  const { title, description, date, location, capacity, price } = data;

  if (!title || !description || !date || !location || !capacity) {
    const error = new Error('Faltan campos obligatorios para crear el evento');
    error.statusCode = 400;
    throw error;
  }

  const created = await eventsRepository.createEvent({
    title: String(title).trim(),
    description: String(description).trim(),
    date: new Date(date),
    location: String(location).trim(),
    capacity: Number(capacity),
    price: price !== undefined ? Number(price) : 0,
    organizer: organizerId
  });

  return {
    id: created._id,
    title: created.title,
    description: created.description,
    date: created.date,
    location: created.location,
    capacity: created.capacity,
    price: created.price,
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

  // Validación de propiedad: organizer solo modifica sus propios eventos; admin modifica cualquiera
  if (user.role !== 'admin' && event.organizer.toString() !== user.id) {
    const error = new Error('No tenés permisos para modificar un evento que no te pertenece');
    error.statusCode = 403;
    throw error;
  }

  const allowedUpdates = {};
  if (updateData.title !== undefined) allowedUpdates.title = String(updateData.title).trim();
  if (updateData.description !== undefined) allowedUpdates.description = String(updateData.description).trim();
  if (updateData.date !== undefined) allowedUpdates.date = new Date(updateData.date);
  if (updateData.location !== undefined) allowedUpdates.location = String(updateData.location).trim();
  if (updateData.capacity !== undefined) allowedUpdates.capacity = Number(updateData.capacity);
  if (updateData.price !== undefined) allowedUpdates.price = Number(updateData.price);
  if (updateData.status !== undefined) allowedUpdates.status = updateData.status;

  return await eventsRepository.updateEvent(eventId, allowedUpdates);
};
