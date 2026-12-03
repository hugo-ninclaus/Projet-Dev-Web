import { Router } from "express";
import { ValidationError, Op } from "sequelize";
import Reservation from "../models/reservation.js";
import Equipment from "../models/equipment.js";
import User from "../models/user.js";
import UsageLog from "../models/usage-log.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";
import validateId, { isUuid } from "../middlewares/validate-id.js";
import formatErrors from "../utils/format-errors.js";

const router = new Router();

// Toutes les routes de réservation demandent d'être connecté
router.use(checkAuth);
router.param("id", validateId);

// Ce qu'on renvoie avec une réservation (on ne renvoie que l'id et l'email de l'utilisateur)
const INCLUDE = [
    { model: User, attributes: ["id", "username"] },
    { model: Equipment }
];

// Charge la réservation et vérifie que c'est la nôtre (ou qu'on est admin)
async function loadReservation(req, res, next) {
    const reservation = await Reservation.findByPk(req.params.id, {
        include: INCLUDE
    });
    if (!reservation) return res.sendStatus(404);
    if (req.user.role !== "ADMIN" && reservation.userId !== req.user.id) return res.sendStatus(403);

    req.reservation = reservation;
    next();
}

// CGET => admin : toutes les réservations / user : seulement les siennes
router.get("", async (req, res) => {
    const where = {};
    if (req.user.role !== "ADMIN") where.userId = req.user.id;
    if (req.query.status) where.status = req.query.status;

    const reservations = await Reservation.findAll({
        where,
        include: INCLUDE,
        order: [["startDate", "DESC"]]
    });
    res.json(reservations);
});

// POST => créer une réservation pour SOI (userId vient du token, pas du body)
router.post("", async (req, res) => {
    const { equipmentId, startDate, endDate, comment } = req.body;
    const today = new Date().toISOString().slice(0, 10);

    if (!isUuid(equipmentId)) return res.status(422).json({ equipmentId: ["Matériel invalide"] });
    if (startDate < today) return res.status(422).json({ startDate: ["La date de début est déjà passée"] });
    if (endDate < startDate) return res.status(422).json({ endDate: ["La date de fin doit être après la date de début"] });

    const equipment = await Equipment.findByPk(equipmentId);
    if (!equipment) return res.status(422).json({ equipmentId: ["Matériel invalide"] });
    if (equipment.status !== "AVAILABLE") return res.status(409).json({ message: "Matériel indisponible" });

    // Le matériel est-il déjà réservé sur ces dates ?
    const conflict = await Reservation.findOne({
        where: {
            equipmentId,
            status: { [Op.in]: ["PENDING", "APPROVED", "IN_PROGRESS"] },
            startDate: { [Op.lte]: endDate },
            endDate: { [Op.gte]: startDate }
        }
    });
    if (conflict) return res.status(409).json({ message: "Matériel déjà réservé sur ces dates" });

    try {
        const reservation = await Reservation.create({
            equipmentId,
            startDate,
            endDate,
            comment,
            userId: req.user.id
        });
        res.status(201).json(reservation);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// GET => une réservation (la sienne ou admin)
router.get("/:id", loadReservation, (req, res) => {
    res.json(req.reservation);
});

// PATCH => changer le statut
//  - admin : PENDING -> APPROVED ou REJECTED
//  - user  : annuler SA réservation si elle est PENDING ou APPROVED
router.patch("/:id", loadReservation, async (req, res) => {
    const { status } = req.body;
    const reservation = req.reservation;

    if (req.user.role === "ADMIN" && ["APPROVED", "REJECTED"].includes(status)) {
        if (reservation.status !== "PENDING") return res.sendStatus(409);
    } else if (status === "CANCELLED" && reservation.userId === req.user.id) {
        if (!["PENDING", "APPROVED"].includes(reservation.status)) return res.sendStatus(409);
    } else {
        return res.sendStatus(403);
    }

    await reservation.update({ status });
    res.json(reservation);
});

// DELETE => supprimer une réservation (admin)
router.delete("/:id", checkAdmin, async (req, res) => {
    const nbDeleted = await Reservation.destroy({
        where: { id: req.params.id }
    });

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});

// GET => historique d'usage d'une réservation (la sienne ou admin)
router.get("/:id/usages", loadReservation, async (req, res) => {
    const usages = await UsageLog.findAll({
        where: { reservationId: req.reservation.id },
        order: [["createdAt", "ASC"]]
    });
    res.json(usages);
});

// POST => enregistrer une sortie ou un retour (admin)
router.post("/:id/usages", checkAdmin, loadReservation, async (req, res) => {
    const { type, condition, comment } = req.body;
    const reservation = req.reservation;

    if (type === "PICKUP" && reservation.status !== "APPROVED") {
        return res.status(409).json({ message: "La réservation doit être validée avant la sortie" });
    }
    if (type === "RETURN" && reservation.status !== "IN_PROGRESS") {
        return res.status(409).json({ message: "Le matériel n'est pas sorti" });
    }

    try {
        const usage = await UsageLog.create({
            type,
            condition,
            comment,
            reservationId: reservation.id
        });

        if (type === "PICKUP") {
            await reservation.update({ status: "IN_PROGRESS" });
        } else {
            await reservation.update({ status: "RETURNED" });
            // Matériel rendu abîmé => il part en maintenance
            if (condition === "DAMAGED" || condition === "BROKEN") {
                await reservation.Equipment.update({ status: "MAINTENANCE" });
            }
        }

        res.status(201).json(usage);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

export default router;
