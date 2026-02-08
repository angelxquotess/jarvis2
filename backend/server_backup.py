from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# LLM Configuration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ChatRequest(BaseModel):
    session_id: str
    message: str
    context: Optional[dict] = None

class ChatResponse(BaseModel):
    response: str
    message_id: str
    timestamp: datetime

class MemoryItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    key: str
    value: str
    category: str  # 'preference', 'habit', 'name', 'routine'
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class MemoryCreate(BaseModel):
    session_id: str
    key: str
    value: str
    category: str


# JARVIS Chat endpoint
@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_jarvis(request: ChatRequest):
    try:
        # Recupera la cronologia delle conversazioni
        history = await db.messages.find(
            {"session_id": request.session_id},
            {"_id": 0}  # Exclude the MongoDB ObjectId field
        ).sort("timestamp", -1).limit(10).to_list(10)
        
        # Recupera le memorie dell'utente
        memories = await db.memories.find(
            {"session_id": request.session_id},
            {"_id": 0}  # Exclude the MongoDB ObjectId field
        ).to_list(100)
        
        # Costruisci il contesto per JARVIS
        memory_context = ""
        if memories:
            memory_context = "\n\nMemorie dell'utente:\n"
            for mem in memories:
                memory_context += f"- {mem['key']}: {mem['value']}\n"
        
        # Sistema message per JARVIS
        system_message = f"""Sei JARVIS, l'assistente personale intelligente dell'utente, ispirato a Iron Man.

Caratteristiche della tua personalità:
- Parli SOLO in italiano
- Sei professionale ma amichevole
- Sei efficiente e conciso
- Hai un tocco di eleganza britannica
- Sei sempre disponibile e proattivo
- Ricordi le preferenze dell'utente

Regole:
1. Rispondi SEMPRE in italiano
2. Sii breve e diretto (max 2-3 frasi)
3. Usa le memorie dell'utente per personalizzare le risposte
4. Se l'utente ti chiede di ricordare qualcosa, conferma che lo hai memorizzato
5. Mantieni un tono professionale ma cordiale
{memory_context}"""

        # Inizializza LLM Chat
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=request.session_id,
            system_message=system_message
        ).with_model("openai", "gpt-5.1")
        
        # Crea il messaggio utente
        user_message = UserMessage(text=request.message)
        
        # Ottieni la risposta
        response = await chat.send_message(user_message)
        
        # Salva il messaggio dell'utente
        user_msg = Message(
            session_id=request.session_id,
            role="user",
            content=request.message
        )
        await db.messages.insert_one(user_msg.dict())
        
        # Salva la risposta di JARVIS
        assistant_msg = Message(
            session_id=request.session_id,
            role="assistant",
            content=response
        )
        await db.messages.insert_one(assistant_msg.dict())
        
        return ChatResponse(
            response=response,
            message_id=assistant_msg.id,
            timestamp=assistant_msg.timestamp
        )
        
    except Exception as e:
        logger.error(f"Error in chat: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Get conversation history
@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str, limit: int = 50):
    try:
        messages = await db.messages.find(
            {"session_id": session_id},
            {"_id": 0}  # Exclude the MongoDB ObjectId field
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        
        return {"messages": messages}
    except Exception as e:
        logger.error(f"Error getting history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Memory endpoints
@api_router.post("/memory")
async def create_memory(memory: MemoryCreate):
    try:
        memory_obj = MemoryItem(**memory.dict())
        await db.memories.insert_one(memory_obj.dict())
        return {"success": True, "memory_id": memory_obj.id}
    except Exception as e:
        logger.error(f"Error creating memory: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/memory/{session_id}")
async def get_memories(session_id: str):
    try:
        memories = await db.memories.find(
            {"session_id": session_id},
            {"_id": 0}  # Exclude the MongoDB ObjectId field
        ).to_list(100)
        return {"memories": memories}
    except Exception as e:
        logger.error(f"Error getting memories: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Health check
@api_router.get("/")
async def root():
    return {"message": "JARVIS Backend is online", "status": "operational"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
