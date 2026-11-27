import jwt from "jsonwebtoken";


export const cookieName = "studiospace_session";
const isProd = process.env.NODE_ENV === "production";
const secure = isProd || process.env.COOKIE_SECURE === "true";
const sameSite = process.env.COOKIE_SAMESITE === "none" ? "none" : "lax";
if (sameSite === "none" && !secure) {
  throw new Error("COOKIE_SAMESITE=none requires COOKIE_SECURE=true (HTTPS)");
}
const cookieOptions = { httpOnly: true, secure, sameSite, path: "/" };


export function tokenFor(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
    issuer: "studiospace",
    audience: "studiospace-web",
  });
}
export function sessionCookie(res, user) {
  res.cookie(cookieName, tokenFor(user), { ...cookieOptions, maxAge: 7 * 86400000 });
}
export function clearSession(res) {
  res.clearCookie(cookieName, cookieOptions);
}
export function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[cookieName];
    if (!token) return res.status(401).json({ message: "Please sign in" });
    req.auth = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "studiospace", audience: "studiospace-web", algorithms: ["HS256"],
    });
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please sign in again" });
  }
}
export function csrfGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (!req.headers.origin || !allowedOrigins.includes(req.headers.origin)) {
    return res.status(403).json({ message: "Untrusted request origin" });
  }
  next();
}
