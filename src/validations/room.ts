import Joi from "joi";

export const validateCreateRoom = Joi.object({
  roomName: Joi.string().required().trim().min(3).max(100).messages({
    "string.empty": "Room name is required",
  }),
  roomType: Joi.string().optional().messages({
    "any.only": "Room type e.g 3 bedroom flat",
    "any.required": "Room type is required",
  }),
  address: Joi.string().required().trim().min(10).messages({
    "string.empty": "Address is required",
    "string.min": "Address must be at least 10 characters",
  }),
  facilities: Joi.object({
    sittingRoom: Joi.number().min(0).default(0),
    bedroom: Joi.number().min(0).default(1),
    kitchen: Joi.number().min(0).default(0),
    bathroom: Joi.number().min(0).default(1),
    toilet: Joi.number().min(0).default(1),
    parkingSpace: Joi.number().min(0).default(0),
  }).optional(),

  serviced: Joi.boolean().optional(),
  totalPayment: Joi.number().required().min(0).messages({
    "number.base": "Total payment must be a number",
    "number.min": "Total payment cannot be negative",
    "any.required": "Total payment is required",
  }),
  furnished: Joi.boolean().optional(),
  description: Joi.string().optional().trim().max(1000).messages({
    "string.max": "Description cannot exceed 1000 characters",
  }),
});

export const validateUpdateRoom = Joi.object({
  roomName: Joi.string().optional().trim().min(3).max(100).messages({
    "string.min": "Room name must be at least 3 characters",
    "string.max": "Room name cannot exceed 100 characters",
  }),
  roomType: Joi.string().optional().messages({
    "any.only": "Room type must be eg 3 bedroom flat",
  }),
  address: Joi.string().optional().trim().min(10).messages({
    "string.min": "Address must be at least 10 characters",
  }),
  facilities: Joi.object({
    sittingRoom: Joi.number().min(0),
    bedroom: Joi.number().min(0),
    kitchen: Joi.number().min(0),
    bathroom: Joi.number().min(0),
    toilet: Joi.number().min(0),
    parkingSpace: Joi.number().min(0),
  }).optional(),
  totalPayment: Joi.number().optional().min(0).messages({
    "number.min": "Total payment cannot be negative",
  }),
  serviced: Joi.boolean().optional(),
  furnished: Joi.boolean().optional(),
  description: Joi.string().optional().trim().max(1000).messages({
    "string.max": "Description cannot exceed 1000 characters",
  }),
  photos: Joi.array().items(Joi.string().uri()).optional().messages({
    "string.uri": "Each photo must be a valid URL",
  }),
  status: Joi.string()
    .valid("available", "booked", "occupied")
    .optional()
    .messages({
      "any.only": "Status must be either available, booked, or occupied",
    }),
})
  .min(1)
  .messages({
    "object.min": "At least one field must be provided for update",
  });

export const validateUpdateRoomStatus = Joi.object({
  status: Joi.string()
    .valid("available", "booked", "occupied")
    .required()
    .messages({
      "any.only": "Status must be either available, booked, or occupied",
      "any.required": "Status is required",
    }),
});
