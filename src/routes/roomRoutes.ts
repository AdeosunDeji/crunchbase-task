// routes/room.ts
import { Router } from "express";
import RoomController from "../controllers/rooms";
import Authentication from "../middlewares/auth";
import validator from "../middlewares/validator";

import {
  validateCreateRoom,
  validateUpdateRoom,
  validateUpdateRoomStatus,
} from "../validations/room";
import validationMiddleware from "../middlewares/validator";

const router = Router();
const { verifyToken } = Authentication;
const {
  createRoom,
  getAllRooms,
  getRoomById,
  getPartnerRooms,
  updateRoom,
  deleteRoom,
  updateRoomStatus,
  getRoomOptions,
} = RoomController;

router.get("/", getAllRooms);
router.get("/options", getRoomOptions);
router.get("/:id", getRoomById);

router.post(
  "/create",
  verifyToken,
  validationMiddleware({ body: validateCreateRoom }),
  createRoom
);
router.get("/partner/my-rooms", verifyToken, getPartnerRooms);
router.put(
  "/:id",
  verifyToken,
  validationMiddleware({ body: validateUpdateRoom }),
  updateRoom
);
router.delete("/:id", verifyToken, deleteRoom);
router.patch(
  "/:id/status",
  verifyToken,
  validator(validateUpdateRoomStatus),
  updateRoomStatus
);

export default router;
