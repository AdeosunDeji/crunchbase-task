import { Router } from "express";
import UserController from "../controllers/user";
import Authentication from "../middlewares/auth";
import validator from "../middlewares/validator";

import {
  validateSignup,
  validateLogin,
  validateAccount,
} from "../validations/user";

const router = Router();
const { verifyToken } = Authentication;
const { createUser, loginUser, verifyAccount, getAllUsers } = UserController;

router.post("/register", validator(validateSignup), createUser);
router.post("/login", validator(validateLogin), loginUser);

router.get("/", verifyToken, getAllUsers);

router.patch("/verify", validator(validateAccount), verifyAccount);

export default router;
