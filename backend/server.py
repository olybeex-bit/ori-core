from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
import uuid
import bcrypt
import jwt
import secrets
from datetime import datetime, timezone, timedelta
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from emergentintegrations.llm.chat import LlmChat, UserMessage

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

JWT_ALGORITHM = "HS256"

def get_jwt_secret():
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=60), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# --- Pydantic Models ---
class RegisterInput(BaseModel):
    name: str
    email: str
    password: str

class LoginInput(BaseModel):
    email: str
    password: str

class ForgotPasswordInput(BaseModel):
    email: str

class ResetPasswordInput(BaseModel):
    token: str
    new_password: str

class ChatMessageInput(BaseModel):
    message: str
    session_id: Optional[str] = None

# --- Auth Routes ---
@api_router.post("/auth/register")
async def register(input_data: RegisterInput, response: Response):
    email = input_data.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "name": input_data.name.strip(),
        "email": email,
        "password_hash": hash_password(input_data.password),
        "role": "member",
        "avatar": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "name": user_doc["name"], "email": email, "role": user_doc["role"]}

@api_router.post("/auth/login")
async def login(input_data: LoginInput, request: Request, response: Response):
    email = input_data.email.lower().strip()
    ip = request.client.host if request.client else "unknown"
    identifier = f"{ip}:{email}"
    
    # Brute force check
    attempt = await db.login_attempts.find_one({"identifier": identifier}, {"_id": 0})
    if attempt and attempt.get("count", 0) >= 5:
        locked_until = attempt.get("locked_until")
        if locked_until and datetime.now(timezone.utc) < datetime.fromisoformat(locked_until):
            raise HTTPException(status_code=429, detail="Too many login attempts. Try again in 15 minutes.")
        else:
            await db.login_attempts.delete_one({"identifier": identifier})
    
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(input_data.password, user["password_hash"]):
        # Increment failed attempts
        await db.login_attempts.update_one(
            {"identifier": identifier},
            {"$inc": {"count": 1}, "$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}},
            upsert=True
        )
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Clear failed attempts
    await db.login_attempts.delete_one({"identifier": identifier})
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "name": user["name"], "email": email, "role": user.get("role", "member")}

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out"}

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return user

@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user_id = str(user["_id"])
        new_access = create_access_token(user_id, user["email"])
        response.set_cookie(key="access_token", value=new_access, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
        return {"message": "Token refreshed"}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

@api_router.post("/auth/forgot-password")
async def forgot_password(input_data: ForgotPasswordInput):
    email = input_data.email.lower().strip()
    user = await db.users.find_one({"email": email})
    # Always return success to prevent email enumeration
    if user:
        token = secrets.token_urlsafe(32)
        await db.password_reset_tokens.insert_one({
            "token": token,
            "user_id": str(user["_id"]),
            "expires_at": datetime.now(timezone.utc) + timedelta(hours=1),
            "used": False
        })
        logger.info(f"Password reset token for {email}: {token}")
    return {"message": "If an account exists with that email, a reset link has been sent."}

@api_router.post("/auth/reset-password")
async def reset_password(input_data: ResetPasswordInput):
    record = await db.password_reset_tokens.find_one({"token": input_data.token, "used": False})
    if not record:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    if datetime.now(timezone.utc) > record["expires_at"]:
        raise HTTPException(status_code=400, detail="Reset token has expired")
    
    await db.users.update_one(
        {"_id": ObjectId(record["user_id"])},
        {"$set": {"password_hash": hash_password(input_data.new_password)}}
    )
    await db.password_reset_tokens.update_one({"token": input_data.token}, {"$set": {"used": True}})
    return {"message": "Password reset successfully"}

# --- Dashboard Routes ---
@api_router.get("/dashboard/metrics")
async def get_dashboard_metrics(request: Request):
    user = await get_current_user(request)
    projects_count = await db.projects.count_documents({})
    tasks_due = await db.tasks.count_documents({"status": {"$ne": "completed"}})
    return {
        "active_projects": projects_count if projects_count > 0 else 24,
        "tasks_due_today": tasks_due if tasks_due > 0 else 18,
        "productivity_score": 87,
        "ai_recommendations": 12,
        "pending_approvals": 6,
        "unread_messages": 9
    }

@api_router.get("/dashboard/projects")
async def get_recent_projects(request: Request):
    await get_current_user(request)
    projects = await db.projects.find({}, {"_id": 0}).sort("created_at", -1).to_list(6)
    if not projects:
        return get_sample_projects()
    return projects

@api_router.get("/dashboard/tasks")
async def get_recent_tasks(request: Request):
    await get_current_user(request)
    tasks = await db.tasks.find({}, {"_id": 0}).sort("created_at", -1).to_list(10)
    if not tasks:
        return get_sample_tasks()
    return tasks

@api_router.get("/dashboard/activity")
async def get_activity_feed(request: Request):
    await get_current_user(request)
    return get_sample_activity()

# --- AI Copilot Routes ---
active_chats = {}

@api_router.post("/ai/chat")
async def ai_chat(input_data: ChatMessageInput, request: Request):
    user = await get_current_user(request)
    session_id = input_data.session_id or str(uuid.uuid4())
    
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    # Get or create chat instance
    chat_key = f"{user['_id']}:{session_id}"
    if chat_key not in active_chats:
        active_chats[chat_key] = LlmChat(
            api_key=api_key,
            session_id=chat_key,
            system_message="""You are ORI AI Copilot, an intelligent assistant for organization management. You help teams with:
- Summarizing project activity and status
- Suggesting next steps and priorities
- Highlighting risks and blockers
- Generating reports and insights
- Answering workspace questions
- Recommending automation workflows

Be concise, professional, and actionable. Format responses with markdown for readability. Use bullet points for lists. Keep responses focused and valuable."""
        ).with_model("openai", "gpt-5.2")
    
    chat = active_chats[chat_key]
    
    # Store user message in DB
    await db.chat_messages.insert_one({
        "session_id": session_id,
        "user_id": user["_id"],
        "role": "user",
        "content": input_data.message,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })
    
    try:
        user_msg = UserMessage(text=input_data.message)
        response_text = await chat.send_message(user_msg)
        
        # Store AI response in DB
        await db.chat_messages.insert_one({
            "session_id": session_id,
            "user_id": user["_id"],
            "role": "assistant",
            "content": response_text,
            "timestamp": datetime.now(timezone.utc).isoformat()
        })
        
        return {"session_id": session_id, "response": response_text}
    except Exception as e:
        logger.error(f"AI chat error: {e}")
        raise HTTPException(status_code=500, detail="AI service temporarily unavailable")

@api_router.get("/ai/history/{session_id}")
async def get_chat_history(session_id: str, request: Request):
    user = await get_current_user(request)
    messages = await db.chat_messages.find(
        {"session_id": session_id, "user_id": user["_id"]},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(100)
    return messages

@api_router.get("/ai/sessions")
async def get_chat_sessions(request: Request):
    user = await get_current_user(request)
    pipeline = [
        {"$match": {"user_id": user["_id"]}},
        {"$group": {"_id": "$session_id", "last_message": {"$last": "$content"}, "timestamp": {"$last": "$timestamp"}}},
        {"$sort": {"timestamp": -1}},
        {"$limit": 20}
    ]
    sessions = await db.chat_messages.aggregate(pipeline).to_list(20)
    return [{"session_id": s["_id"], "last_message": s["last_message"][:80], "timestamp": s["timestamp"]} for s in sessions]

# --- Health ---
@api_router.get("/")
async def root():
    return {"message": "ORI API running", "status": "healthy"}

# --- Sample Data Helpers ---
def get_sample_projects():
    return [
        {"id": "p1", "name": "ORI Church Rollout", "status": "active", "progress": 72, "priority": "high", "team_size": 8, "due_date": "2026-03-15", "description": "Deploy ORI platform across 12 church locations"},
        {"id": "p2", "name": "AI Operations Hub", "status": "active", "progress": 45, "priority": "high", "team_size": 12, "due_date": "2026-04-01", "description": "Central AI-powered operations dashboard"},
        {"id": "p3", "name": "Workflow Automation Engine", "status": "active", "progress": 88, "priority": "medium", "team_size": 5, "due_date": "2026-02-28", "description": "Automated workflow processing system"},
        {"id": "p4", "name": "Team Productivity Initiative", "status": "planning", "progress": 20, "priority": "medium", "team_size": 6, "due_date": "2026-05-10", "description": "Cross-team productivity improvement program"},
        {"id": "p5", "name": "ORI Reporting Suite", "status": "active", "progress": 60, "priority": "low", "team_size": 4, "due_date": "2026-03-30", "description": "Advanced analytics and reporting platform"},
        {"id": "p6", "name": "Security Compliance Audit", "status": "review", "progress": 95, "priority": "high", "team_size": 3, "due_date": "2026-02-20", "description": "Annual security compliance review"}
    ]

def get_sample_tasks():
    return [
        {"id": "t1", "title": "Review AI model performance metrics", "status": "in_progress", "priority": "high", "assignee": "Sarah Chen", "due_date": "2026-02-15", "project": "AI Operations Hub", "labels": ["analytics", "ai"]},
        {"id": "t2", "title": "Deploy staging environment v2.4", "status": "todo", "priority": "high", "assignee": "Marcus Rivera", "due_date": "2026-02-14", "project": "ORI Church Rollout", "labels": ["devops"]},
        {"id": "t3", "title": "Design onboarding flow mockups", "status": "in_progress", "priority": "medium", "assignee": "Aiko Tanaka", "due_date": "2026-02-16", "project": "Team Productivity Initiative", "labels": ["design", "ux"]},
        {"id": "t4", "title": "Configure automated report scheduler", "status": "todo", "priority": "medium", "assignee": "David Park", "due_date": "2026-02-17", "project": "ORI Reporting Suite", "labels": ["automation"]},
        {"id": "t5", "title": "Conduct security penetration testing", "status": "review", "priority": "high", "assignee": "Elena Volkov", "due_date": "2026-02-13", "project": "Security Compliance Audit", "labels": ["security"]},
        {"id": "t6", "title": "Optimize database query performance", "status": "completed", "priority": "low", "assignee": "Sarah Chen", "due_date": "2026-02-12", "project": "AI Operations Hub", "labels": ["backend"]},
        {"id": "t7", "title": "Write API documentation for v3", "status": "in_progress", "priority": "low", "assignee": "Marcus Rivera", "due_date": "2026-02-18", "project": "Workflow Automation Engine", "labels": ["docs"]},
        {"id": "t8", "title": "Implement real-time notifications", "status": "todo", "priority": "high", "assignee": "Aiko Tanaka", "due_date": "2026-02-15", "project": "ORI Church Rollout", "labels": ["frontend", "feature"]}
    ]

def get_sample_activity():
    return [
        {"id": "a1", "user": "Sarah Chen", "action": "completed task", "target": "Review AI model performance metrics", "time": "2 min ago", "type": "task"},
        {"id": "a2", "user": "Marcus Rivera", "action": "pushed update to", "target": "ORI Church Rollout", "time": "15 min ago", "type": "project"},
        {"id": "a3", "user": "Aiko Tanaka", "action": "commented on", "target": "Design onboarding flow mockups", "time": "32 min ago", "type": "comment"},
        {"id": "a4", "user": "ORI AI", "action": "generated report for", "target": "Weekly Productivity Summary", "time": "1 hour ago", "type": "ai"},
        {"id": "a5", "user": "David Park", "action": "created new project", "target": "Q2 Planning Initiative", "time": "2 hours ago", "type": "project"},
        {"id": "a6", "user": "Elena Volkov", "action": "approved", "target": "Security Compliance Audit", "time": "3 hours ago", "type": "approval"},
        {"id": "a7", "user": "ORI AI", "action": "flagged risk in", "target": "Workflow Automation Engine", "time": "4 hours ago", "type": "ai"},
        {"id": "a8", "user": "Sarah Chen", "action": "uploaded file to", "target": "AI Operations Hub", "time": "5 hours ago", "type": "file"}
    ]

# --- Startup ---
@app.on_event("startup")
async def startup():
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.chat_messages.create_index([("session_id", 1), ("timestamp", 1)])
    
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@ori.app")
    admin_password = os.environ.get("ADMIN_PASSWORD", "OriAdmin2026!")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "Admin",
            "role": "admin",
            "avatar": None,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info(f"Admin user seeded: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info("Admin password updated")
    
    # Write test credentials
    os.makedirs("/app/memory", exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write(f"# Test Credentials\n\n## Admin\n- Email: {admin_email}\n- Password: {admin_password}\n- Role: admin\n\n## Auth Endpoints\n- POST /api/auth/register\n- POST /api/auth/login\n- POST /api/auth/logout\n- GET /api/auth/me\n- POST /api/auth/refresh\n- POST /api/auth/forgot-password\n- POST /api/auth/reset-password\n")
    logger.info("ORI API started successfully")

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
