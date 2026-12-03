import { Router } from "express";
import { ValidationError } from "sequelize";
import User from "../models/user.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";
import validateId from "../middlewares/validate-id.js";
import formatErrors from "../utils/format-errors.js";

const router = new Router();

router.param("id", validateId);

// CGET => liste de tous les utilisateurs (admin seulement)
router.get("", checkAuth, checkAdmin, async (req, res) => {
    const users = await User.findAll({
        order: [["createdAt", "DESC"]]
    });
    res.json(users);
});

// POST => inscription (public)
router.post("", async (req, res) => {
    try {
        // On ne prend QUE username et password : impossible de s'inscrire en ADMIN
        const user = await User.create({
            username: req.body.username,
            password: req.body.password
        });
        res.status(201).json(user);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// GET /me => l'utilisateur connecté
router.get("/me", checkAuth, (req, res) => {
    res.json(req.user);
});

// GET => un utilisateur (soi-même ou admin)
router.get("/:id", checkAuth, async (req, res) => {
    if (req.user.role !== "ADMIN" && req.params.id !== req.user.id) return res.sendStatus(403);

    const user = await User.findByPk(req.params.id);
    if (!user) return res.sendStatus(404);
    res.json(user);
});

// PATCH => modifier son mot de passe, ou le rôle (admin)
router.patch("/:id", checkAuth, async (req, res) => {
    const isAdmin = req.user.role === "ADMIN";
    if (!isAdmin && req.params.id !== req.user.id) return res.sendStatus(403);

    const user = await User.findByPk(req.params.id);
    if (!user) return res.sendStatus(404);

    const data = {};
    if (req.body.password) data.password = req.body.password;
    if (isAdmin && req.body.role) data.role = req.body.role;

    try {
        await user.update(data);
        res.json(user);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// DELETE => supprimer un utilisateur (admin, pas soi-même)
router.delete("/:id", checkAuth, checkAdmin, async (req, res) => {
    if (req.params.id === req.user.id) return res.sendStatus(409);

    const nbDeleted = await User.destroy({
        where: { id: req.params.id }
    });

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});

export default router;
