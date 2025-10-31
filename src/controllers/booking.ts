import { Request, Response } from "express";
import models from "../models";
import {
  successResponse,
  errorResponse,
  handleError,
} from "../utils/responses";

/**
 * @class BookingController
 * @description create, update, get bookings
 * @exports BookingController
 */
export default class BookingController {
  /**
   * @param {object} req - The request object
   * @param {object} res - The response object
   * @returns {object} Success message
   */
  static async createBooking(req: Request, res: Response) {
    try {
      const {
        roomId,
        guestName,
        guestPhone,
        checkInDate,
        checkOutDate,
        orders,
        source,
      } = req.body;

      const guestId = req.details?._id;

      if (!guestId) {
        return errorResponse(res, 401, "Unauthorized. User not found.");
      }

      // Check if room exists
      const room = await models.Room.findById(roomId);
      if (!room) {
        return errorResponse(res, 404, "Room not found.");
      }

      // Check if room is available
      if (room.status !== "available") {
        return errorResponse(
          res,
          409,
          `Room is currently ${room.status} and not available for booking.`
        );
      }

      // Check for overlapping bookings
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const bookingDate = Date.now();

      const overlappingBooking = await models.Booking.findOne({
        roomId,
        status: { $in: ["pending", "confirmed"] },
        $or: [
          {
            checkInDate: { $lte: checkOut },
            checkOutDate: { $gte: checkIn },
          },
        ],
      });

      if (overlappingBooking) {
        return errorResponse(
          res,
          409,
          "Room is already booked for the selected dates."
        );
      }

      // Calculate amount
      const numberOfDays = Math.ceil(
        (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
      );
      const amount = Number(room.totalPayment) * numberOfDays * (orders || 1);

      const commission = amount * 0.1;

      // Create booking
      const booking = await models.Booking.create({
        guestId,
        roomId,
        guestName,
        guestPhone,
        bookingDate,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        orders: orders || 0,
        amount,
        commission,
        source: source || "Direct",
        status: "pending",
      });

      // Update room status to booked
      await models.Room.findByIdAndUpdate(roomId, { status: "booked" });
      await models.Booking.findByIdAndUpdate(booking._id, {
        status: "confirmed",
      });

      // Populate booking details
      const populatedBooking = await models.Booking.findById(booking._id)
        .populate("guestId", "companyName companyEmail phone")
        .populate(
          "roomId",
          "roomNumber roomName roomType address totalPayment"
        );

      return successResponse(res, 201, "Booking created successfully.", {
        booking: populatedBooking,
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
  static async getAllBookings(req: Request, res: Response) {
    try {
      const { status, roomId, guestId, search } = req.query;
      let { page, limit }: any = req.query;

      const filter = {} as any;

      if (status) {
        filter.status = status as string;
      }

      if (roomId) {
        filter.roomId = roomId as string;
      }

      if (guestId) {
        filter.guestId = guestId as string;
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

      const bookings = await models.Booking.find(filter)
        .populate("guestId", "companyName companyEmail phone")
        .populate("roomId", "roomNumber roomName roomType address totalPayment")
        .limit(endIndex)
        .skip(startIndex)
        .sort({ createdAt: -1 })
        .exec();

      const count = await models.Booking.countDocuments(filter);
      let totalPages = Math.ceil(count / limit);
      if (totalPages === 0) totalPages = 1;
      const total = bookings.length;

      return successResponse(res, 200, "Bookings retrieved successfully.", {
        total,
        totalPages,
        currentPage: page,
        bookings,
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
  static async getBookingById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.details?._id;

      if (!userId) {
        return errorResponse(res, 401, "Unauthorized. User not found.");
      }

      const booking = await models.Booking.findById(id)
        .populate("guestId", "companyName companyEmail phone")
        .populate(
          "roomId",
          "roomNumber roomName roomType address totalPayment"
        );

      if (!booking) {
        return errorResponse(res, 404, "Booking not found.");
      }

      // Get room to check partner
      const room = await models.Room.findById(booking.roomId);

      // Check authorization - user must be the guest or the room partner
      if (
        booking.guestId.toString() !== userId.toString() &&
        room?.partnerId.toString() !== userId.toString()
      ) {
        return errorResponse(
          res,
          403,
          "Forbidden. You can only view your own bookings."
        );
      }

      return successResponse(res, 200, "Booking retrieved successfully.", {
        booking,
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
  static async getUserBookings(req: Request, res: Response) {
    try {
      const guestId = req.details?._id;

      if (!guestId) {
        return errorResponse(res, 401, "Unauthorized. User not found.");
      }

      let { page, limit, status }: any = req.query;

      const filter: any = { guestId };

      if (status) {
        filter.status = status as string;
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

      const bookings = await models.Booking.find(filter)
        .populate(
          "roomId",
          "roomNumber roomName roomType address totalPayment photos"
        )
        .limit(endIndex)
        .skip(startIndex)
        .sort({ createdAt: -1 })
        .exec();

      const count = await models.Booking.countDocuments(filter);
      let totalPages = Math.ceil(count / limit);
      if (totalPages === 0) totalPages = 1;
      const total = bookings.length;

      return successResponse(
        res,
        200,
        "User bookings retrieved successfully.",
        {
          total,
          totalPages,
          currentPage: page,
          bookings,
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
  static async updateBookingStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.details?._id;

      if (!userId) {
        return errorResponse(res, 401, "Unauthorized. User not found.");
      }

      const booking = await models.Booking.findById(id);

      if (!booking) {
        return errorResponse(res, 404, "Booking not found.");
      }

      // Get room to check partner
      const room = await models.Room.findById(booking.roomId);

      if (!room) {
        return errorResponse(
          res,
          404,
          "Room associated with booking not found."
        );
      }

      // Only the room partner can update booking status
      if (room.partnerId.toString() !== userId.toString()) {
        return errorResponse(
          res,
          403,
          "Forbidden. Only the room owner can update booking status."
        );
      }

      // Update booking status
      const updatedBooking = await models.Booking.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      )
        .populate("guestId", "companyName companyEmail phone")
        .populate(
          "roomId",
          "roomNumber roomName roomType address totalPayment"
        );

      // Update room status based on booking status
      if (status === "confirmed") {
        await models.Room.findByIdAndUpdate(booking.roomId, {
          status: "booked",
        });
      } else if (status === "completed" || status === "cancelled") {
        // Check if there are other active bookings for this room
        const activeBooking = await models.Booking.findOne({
          roomId: booking.roomId,
          _id: { $ne: id },
          status: { $in: ["pending", "confirmed"] },
        });

        if (!activeBooking) {
          await models.Room.findByIdAndUpdate(booking.roomId, {
            status: "available",
          });
        }
      }

      return successResponse(res, 200, "Booking status updated successfully.", {
        booking: updatedBooking,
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
  static async cancelBooking(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.details?._id;

      if (!userId) {
        return errorResponse(res, 401, "Unauthorized. User not found.");
      }

      const booking = await models.Booking.findById(id);

      if (!booking) {
        return errorResponse(res, 404, "Booking not found.");
      }

      // Only the guest who made the booking can cancel it
      if (booking.guestId.toString() !== userId.toString()) {
        return errorResponse(
          res,
          403,
          "Forbidden. You can only cancel your own bookings."
        );
      }

      // Check if booking can be cancelled
      if (booking.status === "completed") {
        return errorResponse(res, 409, "Cannot cancel a completed booking.");
      }

      if (booking.status === "cancelled") {
        return errorResponse(res, 409, "Booking is already cancelled.");
      }

      // Cancel the booking
      const updatedBooking = await models.Booking.findByIdAndUpdate(
        id,
        { status: "cancelled" },
        { new: true }
      )
        .populate("guestId", "companyName companyEmail phone")
        .populate(
          "roomId",
          "roomNumber roomName roomType address totalPayment"
        );

      // Check if there are other active bookings for this room
      const activeBooking = await models.Booking.findOne({
        roomId: booking.roomId,
        _id: { $ne: id },
        status: { $in: ["pending", "confirmed"] },
      });

      // If no active bookings, make room available
      if (!activeBooking) {
        await models.Room.findByIdAndUpdate(booking.roomId, {
          status: "available",
        });
      }

      return successResponse(res, 200, "Booking cancelled successfully.", {
        booking: updatedBooking,
      });
    } catch (error) {
      handleError(error, req);
      return errorResponse(res, 500, "Server error.");
    }
  }
}
