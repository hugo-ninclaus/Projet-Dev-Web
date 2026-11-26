import { Router } from "express";
import securityRouter from "./security.js";
import userRouter from "./user.js";
import categoryRouter from "./category.js";
import equipmentRouter from "./equipment.js";
import reservationRouter from "./reservation.js";

const router = new Router();

router.use("/security", securityRouter);
router.use("/users", userRouter);
router.use("/categories", categoryRouter);
router.use("/equipments", equipmentRouter);
router.use("/reservations", reservationRouter);

export default router;
