/**
 * Auth controller — in-memory implementation (SCAFFOLD).
 * Passwords are hashed with a placeholder function here — swap for
 * bcrypt.hash / bcrypt.compare before this ever touches real users.
 * Tokens are placeholder strings — swap for jsonwebtoken + JWT_SECRET.
 */
let users = [];

function fakeHash(pw) { return 'hashed:' + pw; }

exports.register = (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'name, email and password are required.' });
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const user = { id: 'usr-' + Date.now(), name, email, phone, passwordHash: fakeHash(password), createdAt: new Date().toISOString() };
  users.push(user);
  const { passwordHash, ...safeUser } = user;
  res.status(201).json({ user: safeUser, token: 'demo-token-' + user.id });
};

exports.login = (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email.toLowerCase() === (email || '').toLowerCase() && u.passwordHash === fakeHash(password));
  if (!user) return res.status(401).json({ error: 'Incorrect email or password.' });
  const { passwordHash, ...safeUser } = user;
  res.json({ user: safeUser, token: 'demo-token-' + user.id });
};
