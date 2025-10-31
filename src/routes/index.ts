import { Router } from "express";
import userRoutes from "./userRoutes";
import roomRoutes from "./roomRoutes";
import bookingRoutes from "./bookingRoutes";

const router = Router();

router.use("/users", userRoutes);
router.use("/room", roomRoutes);
router.use("/booking", bookingRoutes);

export default router;
