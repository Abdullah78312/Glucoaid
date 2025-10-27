from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import pandas as pd
import joblib
import json
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Or restrict to ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Load model, scaler, and column order
model = joblib.load("xgb_model.pkl")
scaler = joblib.load("scaler.pkl")
with open("feature_columns.json", "r") as f:
    feature_columns = json.load(f)

# Input data structure
class InputData(BaseModel):
    gender: int              # 0 = Female, 1 = Male
    pregnancies: int         # only used if female
    glucose: float
    blood_pressure: float    # numeric or MAP already calculated
    insulin: float
    bmi: float
    age: int
    heart_disease: int

@app.post("/predict")
def predict(data: InputData):
    try:
        # Logic: males don't get pregnant
        pregnancies = 0 if data.gender == 1 else data.pregnancies

        # Format input row
        row = np.array([[pregnancies, data.glucose, data.blood_pressure, data.insulin,
                         data.bmi, data.age, data.gender, data.heart_disease]])
        df = pd.DataFrame(row, columns=[
            'pregnancies', 'glucose', 'blood_pressure', 'insulin',
            'bmi', 'age', 'gender', 'heart_disease'
        ])
        df = df[feature_columns]

        # Predict
        scaled = scaler.transform(df)
        prob = float(model.predict_proba(scaled)[0][1])  # Convert from numpy.float32


        # Risk categories
        if prob >= 0.75:
            return {
                "probability": round(prob, 3),
                "risk": "high",
                "note": "🟥 High risk — please consult a healthcare provider."
            }
        elif 0.4 <= prob < 0.75:
            return {
                "probability": round(prob, 3),
                "risk": "medium",
                "note": "🟨 Medium risk — monitor your health and maintain healthy habits."
            }
        else:
            return {
                "probability": round(prob, 3),
                "risk": "low",
                "note": "🟩 Low risk — keep up your healthy lifestyle!"
            }

    except Exception as e:
        return {
            "error": f"Something went wrong: {str(e)}"
        }
