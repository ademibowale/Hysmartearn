module.exports = function(requiredRoles=[]) {
  return function(req, res, next) {
    const user = req.user;
    if (!user) return res.status(401).json({ success: false, error: 'Missing auth' });
    const roles = user.roles || [];
    const has = requiredRoles.some(r => roles.includes(r));
    if (!has) return res.status(403).json({ success: false, error: 'Forbidden' });
    next();
  }
};
