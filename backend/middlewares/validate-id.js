const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value) {
    return typeof value === "string" && UUID_REGEX.test(value);
}

// Utilisé avec router.param("id", validateId) : renvoie 422 si l'id n'est pas un UUID
export default function validateId(req, res, next, id) {
    if (!isUuid(id)) return res.sendStatus(422);
    next();
}
