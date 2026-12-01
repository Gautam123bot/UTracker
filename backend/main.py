
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone

from database import Base, engine, get_db
from models import User, Location

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Live Location Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://u-tracker-c1nx.vercel.app"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class UserCreate(BaseModel):
    name: str
    email: str


class LocationUpdate(BaseModel):
    user_id: int
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    accuracy: Optional[float] = None


@app.get("/")
def home():
    return {"message": "Location Tracker API is running"}


# Register a user
@app.post("/users")
def create_user(data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(
        User.email == data.email
    ).first()

    if existing:
        raise HTTPException(400, "Email already registered")

    user = User(name=data.name, email=data.email)

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email
    }


# Get registered users
@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()


# Receive location updates
@app.post("/location/update")
def update_location(
    data: LocationUpdate,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.id == data.user_id
    ).first()

    if not user:
        raise HTTPException(404, "User not found")

    location = db.query(Location).filter(
        Location.user_id == data.user_id
    ).first()

    if location is None:
        location = Location(user_id=data.user_id)
        db.add(location)

    location.latitude = data.latitude
    location.longitude = data.longitude
    location.accuracy = data.accuracy
    location.sharing_active = True
    location.updated_at = datetime.now(timezone.utc)

    db.commit()

    return {"message": "Location updated successfully"}


# Stop location sharing
@app.post("/location/stop/{user_id}")
def stop_sharing(
    user_id: int,
    db: Session = Depends(get_db)
):
    location = db.query(Location).filter(
        Location.user_id == user_id
    ).first()

    if location:
        location.sharing_active = False
        db.commit()

    return {"message": "Location sharing stopped"}


# Admin: Get all users and their latest locations
@app.get("/admin/locations")
def get_all_locations(db: Session = Depends(get_db)):
    users = db.query(User).all()

    result = []

    for user in users:
        location = db.query(Location).filter(
            Location.user_id == user.id
        ).first()

        result.append({
            "user_id": user.id,
            "name": user.name,
            "email": user.email,
            "latitude": location.latitude if location else None,
            "longitude": location.longitude if location else None,
            "accuracy": location.accuracy if location else None,
            "sharing_active": (
                location.sharing_active if location else False
            ),
            "updated_at": (
                location.updated_at.isoformat()
                if location and location.updated_at else None
            )
        })

    return result
