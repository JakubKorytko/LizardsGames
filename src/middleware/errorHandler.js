/**
 * Error handling middleware
 */

/** Junk / probe URLs (e.g. %c0) throw while decoding route params — do not log as a full app error. */
function isMalformedUriParamError(err) {
  return (
    err instanceof URIError ||
    (typeof err.message === 'string' &&
      err.message.includes('Failed to decode param'))
  );
}

export function errorHandler(err, req, res, next) {
  if (isMalformedUriParamError(err)) {
    res.setHeader('Connection', 'close');
    return res.status(400).send('Bad Request');
  }

  console.error('Error:', err);

  // Don't leak error details in production
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : err.message;

  res.status(err.status || 500).json({
    status: 'error',
    message
  });
}

