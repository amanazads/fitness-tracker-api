const mongoose = require("mongoose");

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide a challenge title"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      required: [true, "Please provide a description"],
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    goal: {
      type: Number,
      required: [true, "Please provide a goal value"],
      min: [0, "Goal must be a positive number"],
    },

    progress: {
      type: Number,
      default: 0,
      min: [0, "Progress cannot be negative"],
    },

    status: {
      type: String,
      enum: {
        values: ["Active", "Completed"],
        message: 'Status must be either "Active" or "Completed"',
      },
      default: "Active",
    },

    startDate: {
      type: Date,
      required: [true, "Please provide a start date"],
    },

    endDate: {
      type: Date,
      required: [true, "Please provide an end date"],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Challenge must be created by a user"],
    },
  },
  { timestamps: true }
);

challengeSchema.pre("save", function (next) {
  if (this.startDate && this.endDate && this.startDate >= this.endDate) {
    const error = new Error("End date must be after start date");
    next(error);
    return;
  }
  next();
});

module.exports = mongoose.model("Challenge", challengeSchema);
