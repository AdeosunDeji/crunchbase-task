import Joi from "joi";

export const validateCreateBooking = Joi.object({
  roomId: Joi.string().required().messages({
    "string.empty": "Room ID is required",
    "any.required": "Room ID is required",
  }),
  guestName: Joi.string().required().trim().min(2).max(100).messages({
    "string.empty": "Guest name is required",
    "string.min": "Guest name must be at least 2 characters",
    "string.max": "Guest name cannot exceed 100 characters",
  }),
  guestPhone: Joi.string()
    .required()
    .trim()
    .pattern(/^[0-9]{10,15}$/)
    .messages({
      "string.empty": "Guest phone is required",
      "string.pattern.base": "Guest phone must be between 10 and 15 digits",
    }),
  checkInDate: Joi.date().optional().min("now").messages({
    "date.base": "Check-in date must be a valid date",
    "date.min": "Check-in date cannot be in the past",
    "any.required": "Check-in date is required",
  }),
  checkOutDate: Joi.date().optional().greater(Joi.ref("checkInDate")).messages({
    "date.base": "Check-out date must be a valid date",
    "date.greater": "Check-out date must be after check-in date",
    "any.required": "Check-out date is required",
  }),
  orders: Joi.number().optional().min(1).default(1).messages({
    "number.min": "Orders must be at least 1",
  }),
  source: Joi.string().optional().trim().max(50).messages({
    "string.max": "Source cannot exceed 50 characters",
  }),
});

export const validateUpdateBookingStatus = Joi.object({
  status: Joi.string()
    .valid("pending", "confirmed", "cancelled", "completed")
    .required()
    .messages({
      "any.only":
        "Status must be either pending, confirmed, cancelled, or completed",
      "any.required": "Status is required",
    }),
});
