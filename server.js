const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect("mongodb+srv://jamie:jamie123@cluster0.kklwya0.mongodb.net/quizDB")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const quizSchema = new mongoose.Schema({
  question: String,
  options: [String],
  category: String,
  answer: String,
  explanation: String
});
const Quiz = mongoose.model("Quiz", quizSchema);

// Leaderboard Schema
const leaderboardSchema = new mongoose.Schema({
  name: String,
  score: Number
});
const Leaderboard = mongoose.model("Leaderboard", leaderboardSchema);

// Routes
app.get("/api/quiz", async (req, res) => {
  const quizzes = await Quiz.find();
  res.json(quizzes);
});

app.post("/api/quiz", async (req, res) => {
  const newQuiz = new Quiz(req.body);
  await newQuiz.save();
  res.json({ message: "Quiz saved" });
});

app.delete("/api/quiz/:id", async (req, res) => {
  await Quiz.findByIdAndDelete(req.params.id);
  res.json({ message: "Quiz deleted" });
});

app.post("/api/leaderboard", async (req, res) => {
  const newScore = new Leaderboard(req.body);
  await newScore.save();
  res.json({ message: "Score saved" });
});

app.get("/api/leaderboard", async (req, res) => {
  const scores = await Leaderboard.find().sort({ score: -1 });
  res.json(scores);
});

// Start server
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
