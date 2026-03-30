const mongoose = require("mongoose");

const PredictionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, default: Date.now },

  // Common fields
  age: Number,
  sex: Number,

  // Heart fields
  cp: Number,
  trestbps: Number,
  chol: Number,
  thalach: Number,

  // Diabetes fields
  pregnancies: Number,
  glucose: Number,
  bloodPressure: Number,
  skinThickness: Number,
  insulin: Number,
  bmi: Number,
  diabetesPedigreeFunction: Number,

  modelType: String, // "heart" or "diabetes"
  result: String, // "HIGH" or "LOW"
  probability: Number
});

module.exports = mongoose.model("Prediction", PredictionSchema);

