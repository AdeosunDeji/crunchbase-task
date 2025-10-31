import express from "express";
import cors from "cors";
import session from "express-session";
import router from "./routes/index";
import config from "./config";
import db from "./config/database";
import reqLogger from "./utils/reqLogger";
import { CustomRequest } from "./utils/interface";
import userRoutes from "./routes/userRoutes";
import roomRoutes from "./routes/roomRoutes";
import bookingRoutes from "./routes/bookingRoutes";

const app = express();
const port = config.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use(
  session({
    resave: false,
    saveUninitialized: true,
    secret: config.SECRET as string,
    cookie: { secure: true },
  })
);

declare global {
  namespace Express {
    interface Request extends CustomRequest {}
  }
}

app.use(reqLogger); // request logger
app.use("/api/v1", router);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to CrunchBase app");
});

// Global 404 error handler
app.use((req, res) =>
  res.status(404).send({
    status: "error",
    error: "Not found",
    message: "Route not correct kindly check url.",
  })
);

(async () => {
  process.on("warning", (e) => config.logger.warn(e.stack));
  console.log("Waiting for DATABASE Connection...");
  await db.connect();
  app.listen(config.PORT || 4000, async () => {
    console.log(`${config.APP_NAME} API listening on ${port || 4000}`);
  });
})();

process.on("unhandledRejection", (error: any) => {
  console.log("FATAL UNEXPECTED UNHANDLED REJECTION!", error.message);
  console.error("\n\n", error, "\n\n");
  //  throw error;
});

export default app;
