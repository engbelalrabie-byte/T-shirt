/**
 * auth middleware (SCAFFOLD).
 * Verifies a JWT (see JWT_SECRET in .env.example) and attaches the
 * decoded user to req.user. Currently a passthrough stub so the
 * scaffold runs without a real auth provider wired up yet.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }
  // TODO: verify header.split(' ')[1] with jsonwebtoken + process.env.JWT_SECRET
  // req.user = jwt.verify(token, process.env.JWT_SECRET);
  next();
}

function requireAdmin(req, res, next) {
  // TODO: check req.user.role === 'admin' once real auth is wired up
  next();
}

module.exports = { requireAuth, requireAdmin };
