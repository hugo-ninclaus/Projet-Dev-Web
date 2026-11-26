// A utiliser TOUJOURS après checkAuth (qui remplit req.user)
export default function checkAdmin(req, res, next) {
    if (req.user.role !== "ADMIN") return res.sendStatus(403);
    next();
}
