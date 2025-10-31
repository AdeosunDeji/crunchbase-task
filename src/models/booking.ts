import { Schema, model } from "mongoose";
import { IBooking } from "../utils/interface";

const bookingSchema = new Schema<IBooking>(
  {
    guestId: {
      type: String,
      required: true,
      ref: "User",
    },
    roomId: {
      type: String,
      required: true,
      ref: "Room",
    },
    guestName: {
      type: String,
      required: true,
      trim: true,
    },
    guestPhone: {
      type: String,
      required: true,
      trim: true,
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    checkInDate: {
      type: Date,
      required: true,
    },
    checkOutDate: {
      type: Date,
      required: true,
    },
    orders: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    commission: {
      type: Number,
      default: 0,
      min: 0,
    },
    source: {
      type: String,
      default: "Direct",
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

bookingSchema.index({ guestId: 1 });
bookingSchema.index({ roomId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ checkInDate: 1, checkOutDate: 1 });

bookingSchema.index({
  guestName: "text",
  guestPhone: "text",
});

export default model<IBooking>("Booking", bookingSchema);
