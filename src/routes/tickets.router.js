import { Router } from 'express';
import { listMyTickets, cancelUserTicket } from '../controllers/tickets.controller.js';
import { passportCall } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/my-tickets', passportCall('current', 401, 'No autenticado'), listMyTickets);
router.patch('/:tid/cancel', passportCall('current', 401, 'No autenticado'), cancelUserTicket);

export default router;
