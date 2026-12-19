import passport from 'passport';
import local from 'passport-local';
import jwt from 'passport-jwt';
import { registerUser, validateUserCredentials } from '../services/sessions.service.js';

const LocalStrategy = local.Strategy;
const JWTStrategy = jwt.Strategy;
const ExtractJWT = jwt.ExtractJwt;

const cookieExtractor = (req) => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies.currentUser || null;
  }
  return token;
};

export const initializePassport = () => {
  passport.use(
    'register',
    new LocalStrategy(
      { passReqToCallback: true, usernameField: 'email', session: false },
      async (req, email, password, done) => {
        try {
          const userCreated = await registerUser({ ...req.body, email, password });
          return done(null, userCreated);
        } catch (error) {
          return done(null, false, {
            message: error.message || 'Error al registrar usuario',
            statusCode: error.statusCode || 400
          });
        }
      }
    )
  );

  passport.use(
    'login',
    new LocalStrategy(
      { usernameField: 'email', session: false },
      async (email, password, done) => {
        try {
          const user = await validateUserCredentials({ email, password });
          return done(null, user);
        } catch (error) {
          return done(null, false, {
            message: error.message || 'Credenciales inválidas',
            statusCode: error.statusCode || 401
          });
        }
      }
    )
  );

  passport.use(
    'current',
    new JWTStrategy(
      {
        jwtFromRequest: ExtractJWT.fromExtractors([cookieExtractor]),
        secretOrKey: process.env.JWT_SECRET
      },
      async (jwtPayload, done) => {
        try {
          return done(null, {
            id: jwtPayload.id,
            email: jwtPayload.email,
            role: jwtPayload.role
          });
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );

  // Espacio preparado para futuras estrategias externas (ej. Google, GitHub) sin modificar app.js
};
