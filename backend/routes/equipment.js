import { Router } from "express";
import { ValidationError, Op } from "sequelize";
import Equipment from "../models/equipment.js";
import Category from "../models/category.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";
import validateId, { isUuid } from "../middlewares/validate-id.js";
import formatErrors from "../utils/format-errors.js";

const router = new Router();

router.param("id", validateId);

// CGET => liste du matériel (public) avec filtres : ?categoryId=...&status=...&search=...
router.get("", async (req, res) => {
    const { categoryId, status, search } = req.query;
    const where = {};

    if (categoryId) {
        if (!isUuid(categoryId)) return res.sendStatus(422);
        where.categoryId = categoryId;
    }
    if (status) {
        if (!["AVAILABLE", "MAINTENANCE", "RETIRED"].includes(status)) return res.sendStatus(422);
        where.status = status;
    }
    if (search) {
        // on cherche dans le nom OU la marque
        where[Op.or] = [
            { name: { [Op.iLike]: "%" + search + "%" } },
            { brand: { [Op.iLike]: "%" + search + "%" } }
        ];
    }

    const equipments = await Equipment.findAll({
        where,
        include: Category,
        order: [["name", "ASC"]]
    });
    res.json(equipments);
});

// GET => un matériel (public)
router.get("/:id", async (req, res) => {
    const equipment = await Equipment.findByPk(req.params.id, {
        include: Category
    });
    if (!equipment) return res.sendStatus(404);
    res.json(equipment);
});

// Vérifie que la catégorie envoyée existe
async function checkCategory(categoryId) {
    if (!isUuid(categoryId)) return false;
    const category = await Category.findByPk(categoryId);
    return category !== null;
}

// POST => créer un matériel (admin)
router.post("", checkAuth, checkAdmin, async (req, res) => {
    if (!(await checkCategory(req.body.categoryId))) {
        return res.status(422).json({ categoryId: ["Catégorie invalide"] });
    }

    try {
        const equipment = await Equipment.create({
            name: req.body.name,
            brand: req.body.brand,
            description: req.body.description,
            // pas de photo "" => null (sinon la validation du nom de fichier échoue)
            image: req.body.image === "" ? null : req.body.image,
            dailyPrice: req.body.dailyPrice,
            status: req.body.status,
            categoryId: req.body.categoryId
        });
        res.status(201).json(equipment);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// PATCH => modifier un matériel (admin)
router.patch("/:id", checkAuth, checkAdmin, async (req, res) => {
    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) return res.sendStatus(404);

    if (req.body.categoryId && !(await checkCategory(req.body.categoryId))) {
        return res.status(422).json({ categoryId: ["Catégorie invalide"] });
    }

    try {
        await equipment.update({
            name: req.body.name,
            brand: req.body.brand,
            description: req.body.description,
            // pas de photo "" => null (sinon la validation du nom de fichier échoue)
            image: req.body.image === "" ? null : req.body.image,
            dailyPrice: req.body.dailyPrice,
            status: req.body.status,
            categoryId: req.body.categoryId
        });
        res.json(equipment);
    } catch (error) {
        if (error instanceof ValidationError) {
            res.status(422).json(formatErrors(error));
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// DELETE => supprimer un matériel (admin)
router.delete("/:id", checkAuth, checkAdmin, async (req, res) => {
    const nbDeleted = await Equipment.destroy({
        where: { id: req.params.id }
    });

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});

export default router;
