const mongoose = require("mongoose");
const { verifyToken } = require("../utils/jwt");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1] : null;

  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  try {
    const payload = verifyToken(token);
    const id = payload.sub;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(401).json({ error: "Invalid token." });
    }
    req.userId = id;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

module.exports = { requireAuth };
