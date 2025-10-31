import { Schema, model } from "mongoose";
import { IUser } from "../utils/interface";

const userSchema = new Schema(
  {
    companyEmail: {
      type: String,
      unique: true,
      maxlength: 50,
      trim: true,
      lowercase: true,
    },
    password: { type: String },
    companyName: { type: String },
    phone: { type: String, unique: true },
    verified: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    category: { type: String },
  },
  { timestamps: true }
);

userSchema.index({
  firstName: "text",
  lastName: "text",
});

export default model<IUser>("User", userSchema);
