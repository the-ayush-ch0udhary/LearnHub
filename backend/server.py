# ===================== BASIC SETUP =====================
import os
import uuid
import io
import logging
from datetime import datetime, timezone

from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
BASE_DIR = Path(__file__).parent
load_dotenv(BASE_DIR / ".env")

# ===================== FASTAPI & DB =====================
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form, Header
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient

# ===================== SECURITY & UTILS =====================
import bcrypt
import jwt
import PyPDF2

from pydantic import BaseModel, EmailStr
from typing import List, Optional

# ===================== DATABASE CONNECTION =====================
MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise RuntimeError("MONGO_URI not set")

client = AsyncIOMotorClient(MONGO_URI)
db = client["sparkbyte_db"]

# ===================== APP INIT =====================
app = FastAPI(title="SparkByte API")

JWT_SECRET = os.getenv("JWT_SECRET", "change_this_secret")

# ===================== MODELS =====================
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    language: str = "english"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    language: str
    created_at: datetime

class LectureCreate(BaseModel):
    title: str
    description: str
    transcript: str
    language: str = "english"

class LectureResponse(BaseModel):
    id: str
    title: str
    description: str
    transcript: str
    teacher_id: str
    language: str
    created_at: datetime

class DocumentResponse(BaseModel):
    id: str
    title: str
    content: str
    summary: Optional[str]
    teacher_id: str
    language: str
    created_at: datetime

# ===================== AUTH HELPERS =====================
def generate_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": int(datetime.now(timezone.utc).timestamp()) + 7 * 86400
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

async def current_user(auth: str = Header(None)):
    if not auth or not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing")
    return decode_token(auth.replace("Bearer ", ""))

# ===================== AUTH ROUTES =====================
@app.post("/api/auth/register", response_model=UserResponse)
async def register_user(data: UserCreate):
    if await db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already exists")

    hashed_password = bcrypt.hashpw(
        data.password.encode(),
        bcrypt.gensalt()
    ).decode()

    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    user_doc = {
        "id": user_id,
        "name": data.name,
        "email": data.email,
        "password": hashed_password,
        "role": data.role,
        "language": data.language,
        "created_at": now.isoformat()
    }

    await db.users.insert_one(user_doc)

    return UserResponse(
        id=user_id,
        name=data.name,
        email=data.email,
        role=data.role,
        language=data.language,
        created_at=now
    )

@app.post("/api/auth/login")
async def login_user(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not bcrypt.checkpw(data.password.encode(), user["password"].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = generate_token(user["id"], user["email"], user["role"])

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "language": user.get("language", "english")
        }
    }

# ===================== LECTURES =====================
@app.post("/api/lectures", response_model=LectureResponse)
async def add_lecture(data: LectureCreate, user=Depends(current_user)):
    if user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can add lectures")

    lec_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    lecture = {
        "id": lec_id,
        "title": data.title,
        "description": data.description,
        "transcript": data.transcript,
        "teacher_id": user["user_id"],
        "language": data.language,
        "created_at": now.isoformat()
    }

    await db.lectures.insert_one(lecture)

    lecture["created_at"] = now
    return lecture

@app.get("/api/lectures", response_model=List[LectureResponse])
async def list_lectures():
    lectures = await db.lectures.find({}, {"_id": 0}).to_list(1000)
    for l in lectures:
        l["created_at"] = datetime.fromisoformat(l["created_at"])
    return lectures

# ===================== DOCUMENT UPLOAD =====================
@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    language: str = Form("english"),
    user=Depends(current_user)
):
    if user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can upload documents")

    raw_data = await file.read()

    try:
        reader = PyPDF2.PdfReader(io.BytesIO(raw_data))
        content = "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception:
        content = raw_data.decode(errors="ignore")

    document = {
        "id": str(uuid.uuid4()),
        "title": title,
        "content": content,
        "summary": None,
        "teacher_id": user["user_id"],
        "language": language,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    await db.documents.insert_one(document)
    return {"message": "Document uploaded successfully"}

@app.get("/api/documents", response_model=List[DocumentResponse])
async def list_documents():
    docs = await db.documents.find({}, {"_id": 0}).to_list(1000)
    for d in docs:
        d["created_at"] = datetime.fromisoformat(d["created_at"])
    return docs

# ===================== HEALTH CHECK =====================
@app.get("/")
async def health():
    return {"status": "running", "service": "SparkByte API"}

# ===================== CORS =====================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten later if needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===================== SHUTDOWN =====================
@app.on_event("shutdown")
async def shutdown_event():
    client.close()

# ===================== LOGGING =====================
logging.basicConfig(level=logging.INFO)
