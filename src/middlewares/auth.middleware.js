import passport from 'passport';

export const passportCall = (strategy, defaultStatus = 401, defaultMessage = 'No autenticado') => {
  return (req, res, next) => {
    passport.authenticate(strategy, { session: false }, (err, user, info) => {
      if (err) return next(err);

      if (!user) {
        const statusCode = info?.statusCode || defaultStatus;
        const message = info?.message || defaultMessage;
        return res.status(statusCode).json({
          status: 'error',
          message
        });
      }

      req.user = user;
      next();
    })(req, res, next);
  };
};
