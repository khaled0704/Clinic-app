# Clinic management app

A web app for a small clinic: appointments, patients, invoices, medicine stock and a dashboard, with a model that flags appointments likely to be missed.

![Dashboard](docs/screenshots/dashboard.png)
![Appointments](docs/screenshots/appointments.png)
![Stock](docs/screenshots/stock.png)

## Features
- Login with roles: admin, reception, doctor
- A doctor sees only their own appointments
- Booking with a check against double booking
- Invoices for finished visits
- Medicine stock with low-stock alerts and a movement history
- No-show risk on upcoming appointments

## Built with
React, React Router, Node.js, Express, Prisma, PostgreSQL (Docker), Python, scikit-learn, FastAPI

## Run it
Needs Node.js, Python and Docker.

1. Database: `docker compose up -d`
2. Create `backend/.env`:
   ```
   DATABASE_URL="postgresql://clinic:clinic_dev@localhost:5433/clinic"
   JWT_SECRET="put-a-long-random-text-here"
   ```
3. Backend, in `backend/`:
   ```
   npm install
   npx prisma migrate deploy
   npx prisma generate
   node server.js
   ```
4. Demo data (erases the local database), in `backend/`, PowerShell:
   ```
   $env:SEED_PASSWORD = 'your-password'
   node scripts/seed.js
   ```
   Log in as `admin@clinic.test` with that password.
5. Frontend, in `frontend/`: `npm install`, then `npm run dev`

## No-show prediction (optional)
Download `KaggleV2-May-2016.csv` (Kaggle, "Medical Appointment No Shows") into `ai/data/`, then in `ai/`:
```
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python clean.py
python train.py
uvicorn service:app --port 8000
```
The app works without this service; the risk tag is just hidden.

### Results and limits
Logistic regression on 4 features: AUC 0.670, recall 0.52, precision 0.33.
This is a weak signal: about two of three flagged patients do attend. The data comes from Brazil in 2016, so it is a demonstration, not something to base decisions on.