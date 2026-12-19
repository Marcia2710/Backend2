import { Router } from 'express';
import { getSessionStatus, register, login, current, logout } from '../controllers/sessions.controller.js';
import { passportCall } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getSessionStatus);
router.post('/register', passportCall('register', 400, 'Error en el registro'), register);
router.post('/login', passportCall('login', 401, 'Credenciales inválidas'), login);
router.get('/current', passportCall('current', 401, 'No autenticado'), current);
router.post('/logout', logout);

export default router;
