const express = require("express");
const axios = require("axios");

const Prediction = require("../models/Prediction");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const FLASK_PREDICT_URL = process.env.FLASK_PREDICT_URL || "http://127.0.0.1:5000/predict";

function toNumber(value) {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function mustNumber(value, fieldName) {
  const n = toNumber(value);
  if (n === undefined) {
    const got = value === undefined ? "missing" : typeof value;
    throw new Error(`Invalid field '${fieldName}'. Expected a finite number. Got: ${got}`);
  }
  return n;
}

function pickFirstNumber(body, keys, fieldName) {
  for (const k of keys) {
    const v = toNumber(body?.[k]);
    if (v !== undefined) return v;
  }
  return mustNumber(undefined, fieldName);
}

function predictionToResult(predictionInt) {
  if (predictionInt === 1) return "HIGH";
  if (predictionInt === 0) return "LOW";
  return undefined;
}

router.post("/predict", requireAuth, async (req, res) => {
  try {
    const { modelType } = req.body || {};
    if (modelType !== "heart" && modelType !== "diabetes") {
      return res.status(400).json({ error: "modelType must be 'heart' or 'diabetes'." });
    }

    // Build payload for Flask based on modelType.
    // Note: Flask expects keys in specific casing for diabetes (e.g. "Pregnancies", "Age").
    let flaskPayload = { task: modelType };
    let mongoDoc = { modelType };

    if (modelType === "heart") {
      const age = mustNumber(req.body?.age, "age");
      const sex = mustNumber(req.body?.sex, "sex");
      const cp = mustNumber(req.body?.cp, "cp");
      const trestbps = mustNumber(req.body?.trestbps, "trestbps");
      const chol = mustNumber(req.body?.chol, "chol");
      const thalach = mustNumber(req.body?.thalach, "thalach");

      flaskPayload = { task: "heart", age, sex, cp, trestbps, chol, thalach };
      mongoDoc = { ...mongoDoc, age, sex, cp, trestbps, chol, thalach };
    } else {
      // Diabetes: accept both camelCase (Node schema) and TitleCase (Flask body) variants.
      const age = pickFirstNumber(req.body, ["age", "Age"], "age");

      const pregnancies = pickFirstNumber(
        req.body,
        ["pregnancies", "Pregnancies"],
        "pregnancies"
      );
      const glucose = pickFirstNumber(req.body, ["glucose", "Glucose"], "glucose");
      const bloodPressure = pickFirstNumber(
        req.body,
        ["bloodPressure", "BloodPressure"],
        "bloodPressure"
      );
      const skinThickness = pickFirstNumber(
        req.body,
        ["skinThickness", "SkinThickness"],
        "skinThickness"
      );
      const insulin = pickFirstNumber(req.body, ["insulin", "Insulin"], "insulin");
      const bmi = pickFirstNumber(req.body, ["bmi", "BMI"], "bmi");
      const diabetesPedigreeFunction = pickFirstNumber(
        req.body,
        ["diabetesPedigreeFunction", "DiabetesPedigreeFunction"],
        "diabetesPedigreeFunction"
      );

      // Flask expects this exact casing:
      flaskPayload = {
        task: "diabetes",
        Pregnancies: pregnancies,
        Glucose: glucose,
        BloodPressure: bloodPressure,
        SkinThickness: skinThickness,
        Insulin: insulin,
        BMI: bmi,
        DiabetesPedigreeFunction: diabetesPedigreeFunction,
        Age: age
      };

      mongoDoc = {
        ...mongoDoc,
        // Schema has "age" and "sex". For diabetes, Flask does not need "sex",
        // so we store age and leave sex undefined unless provided.
        age,
        sex: toNumber(req.body?.sex),
        pregnancies,
        glucose,
        bloodPressure,
        skinThickness,
        insulin,
        bmi,
        diabetesPedigreeFunction
      };
    }

    // Call Flask ML API.
    const flaskResp = await axios.post(FLASK_PREDICT_URL, flaskPayload, {
      headers: { "Content-Type": "application/json" },
      timeout: 120000
    });

    const { prediction, probability } = flaskResp.data || {};
    const result = predictionToResult(prediction);
    if (result === undefined) {
      return res.status(500).json({ error: "Unexpected Flask response for prediction value." });
    }

    const probabilityNum = toNumber(probability);
    if (probabilityNum === undefined) {
      return res.status(500).json({ error: "Unexpected Flask response for probability value." });
    }

    // Save into MongoDB.
    const doc = await Prediction.create({
      userId: req.userId,
      ...mongoDoc,
      result,
      probability: probabilityNum
    });

    return res.json({ result: doc.result, probability: doc.probability });
  } catch (err) {
    // Flask error propagation (e.g., validation -> 400 with {error: "..."}).
    if (err?.response?.status) {
      return res.status(err.response.status).json(err.response.data);
    }

    // Flask service is down/unreachable.
    if (
      err?.code === "ECONNREFUSED" ||
      err?.code === "ENOTFOUND" ||
      err?.code === "ETIMEDOUT" ||
      err?.code === "ECONNABORTED"
    ) {
      return res.status(502).json({
        error:
          "Prediction service is unavailable. Ensure the ML service is running and FLASK_PREDICT_URL is correct."
      });
    }

    if (err instanceof Error) {
      return res.status(400).json({ error: err.message });
    }

    return res.status(500).json({ error: "Server error." });
  }
});

router.get("/history", requireAuth, async (req, res) => {
  try {
    const history = await Prediction.find({ userId: req.userId }).sort({ date: -1 }).lean();
    return res.json(history);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch history." });
  }
});

module.exports = router;

