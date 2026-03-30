# Disease Prediction System (Flask + ML)

## 1) Install dependencies
```powershell
pip install -r requirements.txt
```

## 2) Train and save the model
Train Heart and/or Diabetes models.

### Train both in one command
```powershell
python train_both.py --heart-output heart_model.pkl --diabetes-output diabetes_model.pkl
```

### Heart model
This downloads a standard Heart Disease CSV dataset automatically (unless you provide `--dataset-path`).
```powershell
python train_model.py --output-model heart_model.pkl
```

After it finishes, you should have `heart_model.pkl` in the same folder.

### Diabetes model
```powershell
python train_diabetes_model.py --output-model diabetes_model.pkl
```

After it finishes, you should have `diabetes_model.pkl` in the same folder.

## 3) Run the Flask API
```powershell
python app.py
```

API endpoint:
`POST http://127.0.0.1:5000/predict`

Example request:

### Heart request
```json
{
  "task": "heart",
  "age": 63,
  "sex": 1,
  "cp": 3,
  "trestbps": 145,
  "chol": 233,
  "thalach": 150
}
```

### Diabetes request
```json
{
  "task": "diabetes",
  "Pregnancies": 6,
  "Glucose": 148,
  "BloodPressure": 72,
  "SkinThickness": 35,
  "Insulin": 0,
  "BMI": 33.6,
  "DiabetesPedigreeFunction": 0.627,
  "Age": 50
}
```

Example response:
```json
{
  "prediction": 1,
  "probability": 0.82
}
```

