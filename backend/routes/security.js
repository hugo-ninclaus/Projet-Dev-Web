import { Router } from "express";
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = new Router();

router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.sendStatus(401);

    const user = await User.findOne({
        where: { username }
    });

    if (!user) return res.sendStatus(401);

    if (!(await bcrypt.compare(password, user.password))) return res.sendStatus(401);

    const token = jwt.sign({
        username: user.username,
        role: user.role
    }, process.env.JWT_SECRET, {
        subject: user.id,
        expiresIn: "1d"
    });

    res.json({
        token
    });
});

export default router;
