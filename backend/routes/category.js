import { Router } from "express";
import { ValidationError } from "sequelize";
import Category from "../models/category.js";
import Equipment from "../models/equipment.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";
import validateId from "../middlewares/validate-id.js";
import formatErrors from "../utils/format-errors.js";

const router = new Router();

router.param("id", validateId);

// CGET => liste des catégories (public)
router.get("", async (req, res) => {
    const categories = await Category.findAll({
        order: [["name", "ASC"]]
    });
    res.json(categories);
});

// GET => une catégorie (public)
router.get("/:id", async (req, res) => {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.sendStatus(404);
    res.json(category);
});

// POST => créer une catégorie (admin)
router.post("", checkAuth, checkAdmin, async (req, res) => {
    try {
        const category = await Category.create({
            name: req.body.name,
            description: req.body.description
        });
        res.status(201).json(category);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// PATCH => modifier une catégorie (admin)
router.patch("/:id", checkAuth, checkAdmin, async (req, res) => {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.sendStatus(404);

    try {
        await category.update({
            name: req.body.name,
            description: req.body.description
        });
        res.json(category);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// DELETE => supprimer une catégorie (admin) si aucun matériel ne l'utilise
router.delete("/:id", checkAuth, checkAdmin, async (req, res) => {
    const nbEquipments = await Equipment.count({
        where: { categoryId: req.params.id }
    });
    if (nbEquipments > 0) return res.status(409).json({ message: "Catégorie utilisée par du matériel" });

    const nbDeleted = await Category.destroy({
        where: { id: req.params.id }
    });

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});

export default router;
