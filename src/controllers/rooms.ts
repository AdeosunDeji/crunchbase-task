import { Request, Response } from "express";
import models from "../models";
import {
  successResponse,
  errorResponse,
  handleError,
} from "../utils/responses";

/**
 * @class RoomController
 * @description create, update, delete, get rooms
 * @exports RoomController
 */
export default class RoomController {
  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async createRoom(req: Request, res: Response) {
    try {
      const {
        roomName,
        roomType,
        facilities,
        address,
        totalPayment,
        serviced,
        furnished,
        description,
      } = req.body;

      const partnerId = req.details?._id;

      if (!partnerId) {
        return errorResponse(res, 401, "Unauthorized. Partner ID not found.");
      }

      // Check if room with same name already exists for this partner
      const roomExists = await models.Room.findOne({
        roomName,
        partnerId,
      });
      if (roomExists) {
        return errorResponse(res, 409, "Room with this number already exists.");
      }

      const room = await models.Room.create({
        partnerId,
        roomName,
        roomType,
        address,
        facilities: {
          sittingRoom: facilities?.sittingRoom || 0,
          bedroom: facilities?.bedroom || 0,
          kitchen: facilities?.kitchen || 0,
          bathroom: facilities?.bathroom || 0,
          toilet: facilities?.toilet || 0,
          parkingSpace: facilities?.parkingSpace || 0,
        },
        totalPayment,
        serviced: serviced || false,
        furnished: furnished || false,
        description,
        status: "available",
      });

      return successResponse(res, 201, "Room created successfully.", { room });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async getAllRooms(req: Request, res: Response) {
    try {
      const { status, roomType, furnished, serviced, partnerId, search } =
        req.query;
      let { page, limit }: any = req.query;

      const filter = {} as any;

      if (status) {
        filter.status = status as string;
      }

      if (roomType) {
        filter.roomType = roomType as string;
      }

      if (furnished) {
        filter.furnished = furnished === "true";
      }

      if (serviced) {
        filter.serviced = serviced === "true";
      }

      if (partnerId) {
        filter.partnerId = partnerId as string;
      }

      if (search) {
        filter.$text = {
          $search: search as string,
        };
      }

      if (
        (page === undefined || page === null) &&
        (limit === undefined || limit === null)
      ) {
        page = 1;
        limit = 10;
      }

      const startIndex = (page - 1) * limit;
      const endIndex = limit * 1;

      const rooms = await models.Room.find(filter)
        .populate("partnerId", "companyName companyEmail phone")
        .limit(endIndex)
        .skip(startIndex)
        .sort({ createdAt: -1 })
        .exec();

      const count = await models.Room.countDocuments(filter);
      let totalPages = Math.ceil(count / limit);
      if (totalPages === 0) totalPages = 1;
      const total = rooms.length;

      return successResponse(res, 200, "Rooms retrieved successfully.", {
        total,
        totalPages,
        currentPage: page,
        rooms,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async getRoomById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const room = await models.Room.findById(id).populate(
        "partnerId",
        "companyName companyEmail phone"
      );

      if (!room) {
        return errorResponse(res, 404, "Room not found.");
      }

      return successResponse(res, 200, "Room retrieved successfully.", {
        room,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async getPartnerRooms(req: Request, res: Response) {
    try {
      const partnerId = req.details?._id;

      if (!partnerId) {
        return errorResponse(res, 401, "Unauthorized. Partner ID not found.");
      }

      let { page, limit }: any = req.query;

      if (
        (page === undefined || page === null) &&
        (limit === undefined || limit === null)
      ) {
        page = 1;
        limit = 10;
      }

      const startIndex = (page - 1) * limit;
      const endIndex = limit * 1;

      const rooms = await models.Room.find({ partnerId })
        .limit(endIndex)
        .skip(startIndex)
        .sort({ createdAt: -1 })
        .exec();

      const count = await models.Room.countDocuments({ partnerId });
      let totalPages = Math.ceil(count / limit);
      if (totalPages === 0) totalPages = 1;
      const total = rooms.length;

      return successResponse(
        res,
        200,
        "Partner rooms retrieved successfully.",
        {
          total,
          totalPages,
          currentPage: page,
          rooms,
        }
      );
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async updateRoom(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const partnerId = req.details?._id;

      if (!partnerId) {
        return errorResponse(res, 401, "Unauthorized. Partner ID not found.");
      }

      const room = await models.Room.findById(id);

      if (!room) {
        return errorResponse(res, 404, "Room not found.");
      }

      // Check if the room belongs to the partner
      if (room.partnerId.toString() !== partnerId.toString()) {
        return errorResponse(
          res,
          403,
          "Forbidden. You can only update your own rooms."
        );
      }

      const {
        roomName,
        roomType,
        address,
        facilities,
        totalPayment,
        serviced,
        furnished,
        description,
        photos,
        status,
      } = req.body;

      const updatedRoom = await models.Room.findByIdAndUpdate(
        id,
        {
          ...(roomName && { roomName }),
          ...(roomType && { roomType }),
          ...(address && { address }),
          ...(facilities && { facilities }),
          ...(totalPayment && { totalPayment }),
          ...(serviced !== undefined && { serviced }),
          ...(furnished !== undefined && { furnished }),
          ...(description && { description }),
          ...(photos && { photos }),
          ...(status && { status }),
        },
        { new: true }
      );

      return successResponse(res, 200, "Room updated successfully.", {
        room: updatedRoom,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async deleteRoom(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const partnerId = req.details?._id;

      if (!partnerId) {
        return errorResponse(res, 401, "Unauthorized. Partner ID not found.");
      }

      const room = await models.Room.findById(id);

      if (!room) {
        return errorResponse(res, 404, "Room not found.");
      }

      // Check if the room belongs to the partner
      if (room.partnerId.toString() !== partnerId.toString()) {
        return errorResponse(
          res,
          403,
          "Forbidden. You can only delete your own rooms."
        );
      }

      // Check if room has active bookings
      const activeBooking = await models.Booking.findOne({
        roomId: id,
        status: { $in: ["pending", "confirmed"] },
      });

      if (activeBooking) {
        return errorResponse(
          res,
          409,
          "Cannot delete room with active bookings."
        );
      }

      await models.Room.findByIdAndDelete(id);

      return successResponse(res, 200, "Room deleted successfully.");
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async updateRoomStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const partnerId = req.details?._id;

      if (!partnerId) {
        return errorResponse(res, 401, "Unauthorized. Partner ID not found.");
      }

      if (!["available", "booked", "occupied"].includes(status)) {
        return errorResponse(
          res,
          400,
          "Invalid status. Must be 'available', 'booked', or 'occupied'."
        );
      }

      const room = await models.Room.findById(id);

      if (!room) {
        return errorResponse(res, 404, "Room not found.");
      }

      // Check if the room belongs to the partner
      if (room.partnerId.toString() !== partnerId.toString()) {
        return errorResponse(
          res,
          403,
          "Forbidden. You can only update your own rooms."
        );
      }

      const updatedRoom = await models.Room.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      return successResponse(res, 200, "Room status updated successfully.", {
        room: updatedRoom,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }

  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async getRoomOptions(req: Request, res: Response) {
    try {
      const roomTypes = ["single", "double", "suite"];

      return successResponse(res, 200, "Room options retrieved successfully.", {
        roomTypes,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }
}
