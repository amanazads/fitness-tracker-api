const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Internal Server Error";

  if (err.code === 11000) {
    status = 400;
    message = `Duplicate field value. Field '${Object.keys(err.keyPattern)[0]}' already exists.`;
  }

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");
  }

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID format";
  }

  if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token has expired";
  }

  console.error("Error:", { status, message });

  res.status(status).json({
    success: false,
    message: message,
  });
};

const requestLogger = (req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
};

module.exports = {
  errorHandler,
  requestLogger,
};
