import { Schema, model } from "mongoose";
import { IRoom } from "../utils/interface";

const roomSchema = new Schema<IRoom>(
  {
    partnerId: {
      type: String,
      required: true,
      ref: "User",
    },
    roomName: {
      type: String,
      required: true,
      trim: true,
    },
    roomType: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    facilities: {
      sittingRoom: {
        type: Number,
        default: 0,
        min: 0,
      },
      bedroom: {
        type: Number,
        default: 0,
        min: 0,
      },
      kitchen: {
        type: Number,
        default: 0,
        min: 0,
      },
      bathroom: {
        type: Number,
        default: 0,
        min: 0,
      },
      toilet: {
        type: Number,
        default: 0,
        min: 0,
      },
      parkingSpace: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    totalPayment: {
      type: Number,
      required: true,
      min: 0,
    },
    serviced: {
      type: Boolean,
      default: false,
    },
    furnished: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["available", "booked", "occupied"],
      default: "available",
    },
  },
  { timestamps: true }
);

// Index for searching rooms
roomSchema.index({
  roomName: "text",
  address: "text",
  description: "text",
});

roomSchema.index({ partnerId: 1 });
roomSchema.index({ status: 1 });

export default model<IRoom>("Room", roomSchema);
