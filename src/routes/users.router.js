import { Router } from 'express';
import { getUsers } from '../controllers/users.controller.js';
import { passportCall } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';

const router = Router();

router.get('/', passportCall('current', 401, 'No autenticado'), authorize('admin'), getUsers);

export default router;
