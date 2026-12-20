import UsersDAO from '../dao/users.dao.js';
import EventsDAO from '../dao/events.dao.js';
import TicketsDAO from '../dao/tickets.dao.js';

import UsersRepository from './users.repository.js';
import EventsRepository from './events.repository.js';
import TicketsRepository from './tickets.repository.js';

export const usersRepository = new UsersRepository(new UsersDAO());
export const eventsRepository = new EventsRepository(new EventsDAO());
export const ticketsRepository = new TicketsRepository(new TicketsDAO());
