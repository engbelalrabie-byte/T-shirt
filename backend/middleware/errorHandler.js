/**
 * Centralized error handler (SCAFFOLD).
 * Wire this up as the last app.use() in server.js once controllers
 * start throwing typed errors instead of returning inline JSON.
 */
function notFound(req, res, next) {
  res.status(404).json({ error: `Route ${req.originalUrl} not found.` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error.' });
}

module.exports = { notFound, errorHandler };
