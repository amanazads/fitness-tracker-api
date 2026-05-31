const express = require("express");
const router = express.Router();
const challengeController = require("../controllers/challengeController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, challengeController.createChallenge);
router.get("/", protect, challengeController.getAllChallenges);
router.get("/stats", protect, challengeController.getChallengeStats);
router.get("/:id", protect, challengeController.getChallengeById);
router.put("/:id", protect, challengeController.updateChallenge);
router.delete("/:id", protect, challengeController.deleteChallenge);
router.patch("/:id/progress", protect, challengeController.updateProgress);
router.patch("/:id/complete", protect, challengeController.markAsCompleted);

module.exports = router;
