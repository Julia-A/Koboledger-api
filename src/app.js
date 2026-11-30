import express from "express";
import swaggerUi from "swagger-ui-express";
import v1Routes from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { AppError } from "./utils/AppError.js";
import { swaggerDocument } from "./config/swagger.js";


export const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "koboLedger-api",
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "koboLedger-api",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1", v1Routes);

// Serve the OpenAPI specification as JSON
app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerDocument);
});

// Serve the Swagger documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    customSiteTitle: "KoboLedger API Documentation",
    swaggerOptions: {
      docExpansion: "none",
    },
  })
);

// Catch all route
app.use((req, res, next) => {
  const err = new AppError(
    `Route with path: ${req.originalUrl} not found`,
    404,
  );
  next(err);
});

// Error handling middleware
app.use(errorHandler);
