import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
model = joblib.load("model.joblib")

class Visit(BaseModel):
    age: int
    is_female: int
    waiting_days: int
    previous_no_shows: int

@app.post("/predict")
def predict(visit: Visit):
    row = pd.DataFrame([visit.model_dump()])
    score = model.predict_proba(row)[0,1]
    return {"score": round(float(score), 3), "high_risk": bool(score >= 0.5)}
