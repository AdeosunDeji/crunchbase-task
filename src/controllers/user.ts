import { Request, Response } from "express";
import bcrypt from "bcrypt";
import models from "../models";
import {
  successResponse,
  errorResponse,
  handleError,
} from "../utils/responses";
import jwtHelper from "../utils/jwt";
import { IOtp, IFilter } from "../utils/interface";
import sendEmail from "../utils/email";

const { generateToken } = jwtHelper;
/**
 * @class UserController
 * @description create, log in user
 * @exports UserController
 */
export default class UserController {
  /**
   * @param {object} req - The reset request object
   * @param {object} res - The reset errorResponse object
   * @returns {object} Success message
   */
  static async createUser(req: Request, res: Response) {
    try {
      const { email, name, phone, category, password } = req.body;
      const emailExist = await models.User.findOne({ email });
      if (emailExist) {
        return errorResponse(
          res,
          409,
          "email already registered by another user."
        );
      }
      const phoneExist = await models.User.findOne({ phone });
      if (phoneExist) {
        return errorResponse(
          res,
          409,
          "phone number already used by another user."
        );
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      await models.User.create({
        companyEmail: email,
        companyName: name,
        category,
        password: hashedPassword,
        phone,
      });
      const otp = `${Math.floor(100000 + Math.random() * 900000)}`;
      await models.Otp.create({ email, token: otp });
      const subject = "User created";
      const message = `hi, thank you for signing up kindly verify your account with this token ${otp}`;
      await sendEmail(email, subject, message);
      return successResponse(
        res,
        201,
        "Account created successfully, kindly verify your email and login."
      );
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The reset request object
   * @param {object} res - The reset errorResponse object
   * @returns {object} Success message
   */
  static async loginUser(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const user = await models.User.findOne({
        $or: [
          {
            companyEmail: email,
          },
          {
            phone: email,
          },
        ],
      });
      if (!user)
        return errorResponse(res, 404, "email or Phone number not found");
      if (!user.verified) {
        return errorResponse(
          res,
          409,
          "Kindly verify your account before logging in."
        );
      }
      const validpass = await bcrypt.compare(password, user.password);
      if (!validpass) {
        return errorResponse(res, 404, "Password is not correct!.");
      }

      const { _id, companyEmail, phone } = user;
      const token = await generateToken({ _id, companyEmail, phone });
      if (user.active !== true) {
        return errorResponse(
          res,
          403,
          "User account temporarily on hold, contact admin"
        );
      }
      const userDetails = {
        _id,
        companyEmail,
        companyName: user.companyName,
        phone: user.phone,
        active: user.active,
      };
      return successResponse(res, 200, "User Logged in Successfully.", {
        token,
        userDetails,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error");
    }
  }

  /**
   * @param {object} req - The reset request object
   * @param {object} res - The reset errorResponse object
   * @returns {object} Success message
   */
  static async verifyAccount(req: Request, res: Response) {
    try {
      const { token } = req.body;
      const otp: IOtp | null = await models.Otp.findOne({ token });
      if (!otp) {
        return errorResponse(res, 404, "Otp does not exist.");
      }
      if (otp.expired) {
        return errorResponse(res, 409, "Otp has already been used.");
      }

      await models.User.findOneAndUpdate(
        { companyEmail: otp.email },
        { verified: true }
      );
      await models.Otp.findOneAndUpdate(
        { email: otp.email },
        { expired: true }
      );
      return successResponse(
        res,
        200,
        "Account verified successfully kindly login."
      );
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error");
    }
  }

  /**
   * @param {object} req - The reset request object
   * @param {object} res - The reset errorResponse object
   * @returns {object} Success message
   */
  static async getAllUsers(req: Request, res: Response) {
    try {
      const { status, role, name } = req.query;
      let { page, limit }: any = req.query;
      const filter = {} as IFilter;
      status
        ? (filter.verified = status as string)
        : (filter.verified = "true");
      role ? (filter.role = role as string) : (filter.role = "user");
      if (name) {
        filter.$text = {
          $search: name as string,
        };
      }
      if (
        (page === undefined || page === null) &&
        (limit === undefined || limit === null)
      ) {
        page = 1;
        limit = 5;
      }
      const startIndex = (page - 1) * limit;
      const endIndex = limit * 1;
      const users = await models.User.find(filter)
        .select("-password")
        .limit(endIndex)
        .skip(startIndex)
        .exec();

      const count = (await models.User.countDocuments()) - 2;
      let totalPages = Math.ceil(count / limit) - 1;
      if (totalPages === 0) totalPages = 1;
      const total = users.length;
      return successResponse(
        res,
        200,
        "Account verified successfully kindly login.",
        {
          total,
          totalPages,
          currentPage: page,
          users,
        }
      );
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error");
    }
  }
}
