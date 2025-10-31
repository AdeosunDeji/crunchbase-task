import { Router } from "express";
import BookingController from "../controllers/booking";
import Authentication from "../middlewares/auth";
import validator from "../middlewares/validator";

import {
  validateCreateBooking,
  validateUpdateBookingStatus,
} from "../validations/booking";
import validationMiddleware from "../middlewares/validator";

const router = Router();
const { verifyToken } = Authentication;
const {
  createBooking,
  getAllBookings,
  getBookingById,
  getUserBookings,
  updateBookingStatus,
  cancelBooking,
} = BookingController;

// All booking routes require authentication
router.post(
  "/",
  verifyToken,
  validationMiddleware({ body: validateCreateBooking }),
  createBooking
);
router.get("/", verifyToken, getAllBookings);
router.get("/my-bookings", verifyToken, getUserBookings);
router.get("/:id", verifyToken, getBookingById);
router.patch(
  "/:id/status",
  verifyToken,
  validator(validateUpdateBookingStatus),
  updateBookingStatus
);
router.patch("/:id/cancel", verifyToken, cancelBooking);

export default router;
