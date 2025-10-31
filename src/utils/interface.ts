export interface IUser {
  _id?: string;
  companyName?: string;
  companyEmail: string;
  phone?: string;
  password: string;
  verified?: boolean;
  active: boolean;
  category?: "Shortlet" | "Resort" | "Hotel" | "Event Center";
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CustomRequest {
  details: IUser;
  file: object;
  params: object;
  query: object;
  path: object;
}

interface Person {
  $search: string;
}

export interface IFilter {
  verified?: string;
  role?: string;
  $text: Person;
}

export interface IOtp {
  _id?: string;
  email: string;
  token: number;
  expired: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ILogin {
  email: string;
  password: string;
}

export interface IRoom {
  _id: String;
  partnerId: String;
  roomName: String;
  roomType: String;
  address: String;
  facilities: {
    sittingRoom: Number;
    bedroom: Number;
    kitchen: Number;
    bathroom: Number;
    toilet: Number;
    parkingSpace: Number;
  };
  totalPayment: Number;
  serviced: Boolean;
  furnished: Boolean;
  description: String;
  status: "available" | "booked" | "occupied";
  createdAt: Date;
}

export interface IBooking {
  _id: String;
  guestId: String;
  roomId: String;
  guestName: String;
  guestPhone: String;
  bookingDate: Date;
  checkInDate: Date;
  checkOutDate: Date;
  orders: Number;
  amount: Number;
  commission: Number;
  source: String;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  createdAt: Date;
  updatedAt: Date;
}
