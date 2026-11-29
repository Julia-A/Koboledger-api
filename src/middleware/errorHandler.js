import { AppError } from "../utils/AppError.js";



export const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    const message = err.message;
    const statusCode = err.statusCode;


    return res.status(statusCode).json({
      success: false,
      message
    });
  }

  if(err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body request"
    })
  }

  console.error(err)

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
