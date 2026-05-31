const Challenge = require("../models/Challenge");

exports.createChallenge = async (req, res, next) => {
  try {
    const { title, description, goal, startDate, endDate } = req.body;

    if (!title || !description || !goal || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const challenge = new Challenge({
      title,
      description,
      goal,
      startDate,
      endDate,
      createdBy: req.user.id,
    });

    await challenge.save();

    res.status(201).json({
      success: true,
      message: "Challenge created successfully",
      data: { challenge },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllChallenges = async (req, res, next) => {
  try {
    const { status } = req.query;

    const filter = { createdBy: req.user.id };
    if (status) filter.status = status;

    const challenges = await Challenge.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Challenges retrieved successfully",
      count: challenges.length,
      data: { challenges },
    });
  } catch (error) {
    next(error);
  }
};

exports.getChallengeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const challenge = await Challenge.findById(id).populate("createdBy", "name email");

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    if (challenge.createdBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this challenge",
      });
    }

    res.status(200).json({
      success: true,
      message: "Challenge retrieved successfully",
      data: { challenge },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateChallenge = async (req, res, next) => {
  try {
    const { id } = req.params;
    const challenge = await Challenge.findById(id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this challenge",
      });
    }

    const updatedChallenge = await Challenge.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Challenge updated successfully",
      data: { challenge: updatedChallenge },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteChallenge = async (req, res, next) => {
  try {
    const { id } = req.params;
    const challenge = await Challenge.findById(id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this challenge",
      });
    }

    await Challenge.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Challenge deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;

    if (progress === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide progress value",
      });
    }

    const challenge = await Challenge.findById(id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this challenge",
      });
    }

    challenge.progress = progress;
    if (challenge.progress >= challenge.goal) {
      challenge.status = "Completed";
    }

    await challenge.save();

    res.status(200).json({
      success: true,
      message: "Progress updated successfully",
      data: { challenge },
    });
  } catch (error) {
    next(error);
  }
};

exports.markAsCompleted = async (req, res, next) => {
  try {
    const { id } = req.params;
    const challenge = await Challenge.findById(id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this challenge",
      });
    }

    if (challenge.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Challenge is already completed",
      });
    }

    challenge.status = "Completed";
    await challenge.save();

    res.status(200).json({
      success: true,
      message: "Challenge marked as completed",
      data: { challenge },
    });
  } catch (error) {
    next(error);
  }
};

exports.getChallengeStats = async (req, res, next) => {
  try {
    const challenges = await Challenge.find({ createdBy: req.user.id });

    const totalChallenges = challenges.length;
    const completedChallenges = challenges.filter((c) => c.status === "Completed").length;
    const activeChallenges = challenges.filter((c) => c.status === "Active").length;

    const averageProgress =
      totalChallenges > 0
        ? (challenges.reduce((sum, c) => sum + c.progress, 0) / totalChallenges).toFixed(2)
        : 0;

    res.status(200).json({
      success: true,
      message: "Challenge statistics retrieved successfully",
      data: {
        stats: {
          totalChallenges,
          completedChallenges,
          activeChallenges,
          averageProgress,
          completionPercentage: ((completedChallenges / totalChallenges) * 100 || 0).toFixed(2),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// CONTROLLER: Create Challenge
// ============================================================
// This controller creates a new fitness challenge
// Only authenticated users can create challenges

exports.createChallenge = async (req, res, next) => {
  try {
    // Destructure challenge data from request body
    const { title, description, goal, startDate, endDate } = req.body;

    // Validation: Check if all required fields are provided
    if (!title || !description || !goal || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, goal, startDate, endDate',
      });
    }

    // Create new Challenge object
    // req.user.id comes from the protect middleware (authenticated user)
    const challenge = new Challenge({
      title,
      description,
      goal,
      startDate,
      endDate,
      createdBy: req.user.id, // Automatically set the creator
    });

    // Save challenge to database
    await challenge.save();

    // Send success response
    return res.status(201).json({
      success: true,
      message: 'Challenge created successfully',
      data: {
        challenge,
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Get All Challenges (for logged-in user)
// ============================================================
// This controller retrieves all challenges created by the logged-in user
// Users can only see their own challenges

exports.getAllChallenges = async (req, res, next) => {
  try {
    // Get optional filter parameter from query string
    // Example: /challenges?status=Active
    const { status } = req.query;

    // Build filter object
    // Always filter by createdBy to show only user's own challenges
    const filter = {
      createdBy: req.user.id,
    };

    // If status is provided in query, add it to filter
    if (status) {
      filter.status = status;
    }

    // Find all challenges matching the filter
    // .populate('createdBy') retrieves the full user details instead of just the ID
    const challenges = await Challenge.find(filter)
      .populate('createdBy', 'name email') // Only retrieve name and email from user
      .sort({ createdAt: -1 }); // Sort by newest first

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Challenges retrieved successfully',
      count: challenges.length,
      data: {
        challenges,
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Get Challenge By ID
// ============================================================
// This controller retrieves a specific challenge by its ID
// Users can only view their own challenges

exports.getChallengeById = async (req, res, next) => {
  try {
    // Get challenge ID from URL parameter
    const { id } = req.params;

    // Find challenge by ID
    const challenge = await Challenge.findById(id).populate('createdBy', 'name email');

    // If challenge not found
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    // Check if the logged-in user is the creator of this challenge
    // Convert ObjectId to string for comparison
    if (challenge.createdBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this challenge',
      });
    }

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Challenge retrieved successfully',
      data: {
        challenge,
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Update Challenge
// ============================================================
// This controller updates a challenge
// Users can only update their own challenges

exports.updateChallenge = async (req, res, next) => {
  try {
    // Get challenge ID from URL parameter
    const { id } = req.params;

    // Get the update data from request body
    const updateData = req.body;

    // Find the challenge first to check ownership
    const challenge = await Challenge.findById(id);

    // If challenge not found
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    // Check if the logged-in user is the creator
    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this challenge',
      });
    }

    // Update the challenge with new data
    // { new: true } returns the updated document instead of the old one
    const updatedChallenge = await Challenge.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true, // Run schema validations on update
    });

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Challenge updated successfully',
      data: {
        challenge: updatedChallenge,
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Delete Challenge
// ============================================================
// This controller deletes a challenge
// Users can only delete their own challenges

exports.deleteChallenge = async (req, res, next) => {
  try {
    // Get challenge ID from URL parameter
    const { id } = req.params;

    // Find the challenge first to check ownership
    const challenge = await Challenge.findById(id);

    // If challenge not found
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    // Check if the logged-in user is the creator
    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this challenge',
      });
    }

    // Delete the challenge
    await Challenge.findByIdAndDelete(id);

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Challenge deleted successfully',
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Update Challenge Progress
// ============================================================
// This controller updates the progress of a challenge
// Helps track how much progress has been made towards the goal

exports.updateProgress = async (req, res, next) => {
  try {
    // Get challenge ID from URL parameter
    const { id } = req.params;

    // Get the new progress value from request body
    const { progress } = req.body;

    // Validation: Check if progress is provided
    if (progress === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide progress value',
      });
    }

    // Find the challenge
    const challenge = await Challenge.findById(id);

    // If challenge not found
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    // Check if the logged-in user is the creator
    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this challenge',
      });
    }

    // Update the progress
    challenge.progress = progress;

    // Auto-complete challenge if progress reaches or exceeds goal
    if (challenge.progress >= challenge.goal) {
      challenge.status = 'Completed';
    }

    // Save the updated challenge
    await challenge.save();

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        challenge,
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Mark Challenge as Completed
// ============================================================
// This controller marks a challenge as completed manually
// Even if the progress hasn't reached the goal

exports.markAsCompleted = async (req, res, next) => {
  try {
    // Get challenge ID from URL parameter
    const { id } = req.params;

    // Find the challenge
    const challenge = await Challenge.findById(id);

    // If challenge not found
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    // Check if the logged-in user is the creator
    if (challenge.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this challenge',
      });
    }

    // Check if already completed
    if (challenge.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Challenge is already completed',
      });
    }

    // Mark as completed
    challenge.status = 'Completed';

    // Save the updated challenge
    await challenge.save();

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Challenge marked as completed',
      data: {
        challenge,
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};

// ============================================================
// CONTROLLER: Get Challenge Statistics
// ============================================================
// This controller returns statistics about user's challenges

exports.getChallengeStats = async (req, res, next) => {
  try {
    // Get all challenges for the user
    const challenges = await Challenge.find({ createdBy: req.user.id });

    // Calculate statistics
    const totalChallenges = challenges.length;
    const completedChallenges = challenges.filter((c) => c.status === 'Completed').length;
    const activeChallenges = challenges.filter((c) => c.status === 'Active').length;

    // Calculate average progress
    const averageProgress =
      totalChallenges > 0
        ? (challenges.reduce((sum, c) => sum + c.progress, 0) / totalChallenges).toFixed(2)
        : 0;

    // Send success response
    return res.status(200).json({
      success: true,
      message: 'Challenge statistics retrieved successfully',
      data: {
        stats: {
          totalChallenges,
          completedChallenges,
          activeChallenges,
          averageProgress,
          completionPercentage: ((completedChallenges / totalChallenges) * 100 || 0).toFixed(2),
        },
      },
    });
  } catch (error) {
    // Pass any errors to error handling middleware
    next(error);
  }
};
