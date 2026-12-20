import { Router } from 'express';
import {
  getEvents,
  getEventDetail,
  createEvent,
  updateEvent,
  updateEventStatus
} from '../controllers/events.controller.js';
import { createEventTicket, listEventTickets } from '../controllers/tickets.controller.js';
import { passportCall } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';

const router = Router();

router.get('/', getEvents);
router.get('/:id', getEventDetail);
router.post('/', passportCall('current', 401, 'No autenticado'), authorize('organizer', 'admin'), createEvent);
router.put('/:id', passportCall('current', 401, 'No autenticado'), authorize('organizer', 'admin'), updateEvent);
router.patch('/:id/status', passportCall('current', 401, 'No autenticado'), authorize('organizer', 'admin'), updateEventStatus);

// Rutas de inscripciones/tickets asociadas a un evento
router.post('/:eid/tickets', passportCall('current', 401, 'No autenticado'), createEventTicket);
router.get('/:eid/tickets', passportCall('current', 401, 'No autenticado'), authorize('organizer', 'admin'), listEventTickets);

export default router;
