from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
from emergentintegrations.llm.chat import LlmChat, UserMessage
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# API Keys Configuration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')
ANTHROPIC_API_KEY = os.environ.get('ANTHROPIC_API_KEY', '')
GOOGLE_API_KEY = os.environ.get('GOOGLE_API_KEY', '')

# Email Configuration
SMTP_HOST = os.environ.get('SMTP_HOST', 'smtp.gmail.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
SMTP_USER = os.environ.get('SMTP_USER', '')
SMTP_PASSWORD = os.environ.get('SMTP_PASSWORD', '')

# Telegram Configuration
TELEGRAM_BOT_TOKEN = os.environ.get('TELEGRAM_BOT_TOKEN', '')

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ============================================================================
# MODELS
# ============================================================================

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ChatRequest(BaseModel):
    session_id: str
    message: str
    ai_provider: Optional[str] = "openai"  # openai, anthropic, google
    ai_model: Optional[str] = "gpt-5.1"
    context: Optional[dict] = None

class ChatResponse(BaseModel):
    response: str
    message_id: str
    timestamp: datetime
    ai_provider: str
    ai_model: str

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

class AIProvider(BaseModel):
    id: str
    name: str
    models: List[str]
    available: bool

class PhoneActionRequest(BaseModel):
    action: str  # 'call', 'open_app', 'set_alarm', 'send_sms', 'send_email', 'control_setting'
    params: Dict[str, Any]

class MessageRequest(BaseModel):
    platform: str  # 'whatsapp', 'telegram', 'instagram', 'sms', 'email'
    recipient: str
    message: str
    session_id: str

class TranslationRequest(BaseModel):
    text: str
    target_language: str
    source_language: Optional[str] = "auto"

class Note(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class NoteCreate(BaseModel):
    session_id: str
    content: str
    timestamp: str


# ============================================================================
# AI PROVIDER ENDPOINTS
# ============================================================================

@api_router.get("/ai/providers")
async def get_ai_providers():
    """Get available AI providers and their models"""
    providers = []
    
    # OpenAI
    if EMERGENT_LLM_KEY or OPENAI_API_KEY:
        providers.append({
            "id": "openai",
            "name": "OpenAI",
            "models": ["gpt-5.2", "gpt-5.1", "gpt-4o", "gpt-4o-mini"],
            "available": True
        })
    
    # Anthropic Claude
    if EMERGENT_LLM_KEY or ANTHROPIC_API_KEY:
        providers.append({
            "id": "anthropic",
            "name": "Anthropic Claude",
            "models": ["claude-sonnet-4.5", "claude-opus-4.5", "claude-haiku-4.5"],
            "available": True
        })
    
    # Google Gemini
    if EMERGENT_LLM_KEY or GOOGLE_API_KEY:
        providers.append({
            "id": "google",
            "name": "Google Gemini",
            "models": ["gemini-3-flash", "gemini-3-pro"],
            "available": True
        })
    
    return {"providers": providers}


# ============================================================================
# CHAT ENDPOINT (Updated with AI Provider Selection)
# ============================================================================

@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_jarvis(request: ChatRequest):
    try:
        # Recupera la cronologia delle conversazioni
        history = await db.messages.find(
            {"session_id": request.session_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(10).to_list(10)
        
        # Recupera le memorie dell'utente
        memories = await db.memories.find(
            {"session_id": request.session_id},
            {"_id": 0}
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
- Puoi controllare il telefono, inviare messaggi, gestire chiamate e impostazioni
- Puoi tradurre lingue in tempo reale
- Puoi dare suggerimenti proattivi basati sul contesto

Regole:
1. Rispondi SEMPRE in italiano
2. Sii breve e diretto (max 2-3 frasi)
3. Usa le memorie dell'utente per personalizzare le risposte
4. Se l'utente ti chiede di ricordare qualcosa, conferma che lo hai memorizzato
5. Mantieni un tono professionale ma cordiale
6. Se l'utente chiede di fare azioni sul telefono (chiamate, messaggi, aprire app), conferma l'azione
{memory_context}"""

        # Determina API key basata sul provider
        api_key = EMERGENT_LLM_KEY
        if request.ai_provider == "openai" and OPENAI_API_KEY:
            api_key = OPENAI_API_KEY
        elif request.ai_provider == "anthropic" and ANTHROPIC_API_KEY:
            api_key = ANTHROPIC_API_KEY
        elif request.ai_provider == "google" and GOOGLE_API_KEY:
            api_key = GOOGLE_API_KEY
        
        # Inizializza LLM Chat con provider selezionato
        chat = LlmChat(
            api_key=api_key,
            session_id=request.session_id,
            system_message=system_message
        ).with_model(request.ai_provider, request.ai_model)
        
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
            timestamp=assistant_msg.timestamp,
            ai_provider=request.ai_provider,
            ai_model=request.ai_model
        )
        
    except Exception as e:
        logger.error(f"Error in chat: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# PHONE CONTROL ENDPOINTS
# ============================================================================

@api_router.post("/phone/action")
async def phone_action(request: PhoneActionRequest):
    """Handle phone actions - frontend will execute native actions"""
    try:
        # Log the action request
        action_log = {
            "action": request.action,
            "params": request.params,
            "timestamp": datetime.utcnow(),
            "status": "pending"
        }
        
        # Store action in database for tracking
        await db.phone_actions.insert_one(action_log)
        
        return {
            "success": True,
            "action": request.action,
            "message": f"Azione {request.action} inviata al dispositivo"
        }
        
    except Exception as e:
        logger.error(f"Error in phone action: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/phone/sms")
async def send_sms_intent(request: MessageRequest):
    """Prepare SMS intent data for frontend"""
    try:
        return {
            "success": True,
            "platform": "sms",
            "recipient": request.recipient,
            "message": request.message,
            "action": "send_sms"
        }
    except Exception as e:
        logger.error(f"Error preparing SMS: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/phone/email")
async def send_email(request: MessageRequest):
    """Send email using SMTP"""
    try:
        if not SMTP_USER or not SMTP_PASSWORD:
            return {
                "success": False,
                "error": "Email non configurata. Aggiungi SMTP_USER e SMTP_PASSWORD nel file .env"
            }
        
        msg = MIMEMultipart()
        msg['From'] = SMTP_USER
        msg['To'] = request.recipient
        msg['Subject'] = "Messaggio da JARVIS"
        
        body = request.message
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
        server.starttls()
        server.login(SMTP_USER, SMTP_PASSWORD)
        text = msg.as_string()
        server.sendmail(SMTP_USER, request.recipient, text)
        server.quit()
        
        return {
            "success": True,
            "platform": "email",
            "recipient": request.recipient,
            "message": "Email inviata con successo"
        }
        
    except Exception as e:
        logger.error(f"Error sending email: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# TRANSLATION ENDPOINT
# ============================================================================

@api_router.post("/translate")
async def translate_text(request: TranslationRequest):
    """Translate text using AI"""
    try:
        # Use AI to translate
        api_key = EMERGENT_LLM_KEY or OPENAI_API_KEY
        
        translation_prompt = f"Traduci questo testo in {request.target_language}. Rispondi SOLO con la traduzione, senza spiegazioni:\n\n{request.text}"
        
        chat = LlmChat(
            api_key=api_key,
            session_id="translation",
            system_message="Sei un traduttore professionale. Traduci il testo fornito nella lingua richiesta."
        ).with_model("openai", "gpt-5.1")
        
        user_message = UserMessage(text=translation_prompt)
        translation = await chat.send_message(user_message)
        
        return {
            "success": True,
            "original": request.text,
            "translated": translation,
            "source_language": request.source_language,
            "target_language": request.target_language
        }
        
    except Exception as e:
        logger.error(f"Error translating: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# CHAT HISTORY
# ============================================================================

@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str, limit: int = 50):
    try:
        messages = await db.messages.find(
            {"session_id": session_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        
        return {"messages": messages}
    except Exception as e:
        logger.error(f"Error getting history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# MEMORY ENDPOINTS
# ============================================================================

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
            {"_id": 0}
        ).to_list(100)
        return {"memories": memories}
    except Exception as e:
        logger.error(f"Error getting memories: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# NOTES ENDPOINTS
# ============================================================================

@api_router.post("/notes")
async def create_note(note: NoteCreate):
    """Crea una nota vocale"""
    try:
        note_obj = Note(
            session_id=note.session_id,
            content=note.content,
            timestamp=datetime.fromisoformat(note.timestamp.replace('Z', '+00:00'))
        )
        await db.notes.insert_one(note_obj.dict())
        return {"success": True, "note_id": note_obj.id}
    except Exception as e:
        logger.error(f"Error creating note: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/notes/{session_id}")
async def get_notes(session_id: str, limit: int = 20):
    """Recupera note dell'utente"""
    try:
        notes = await db.notes.find(
            {"session_id": session_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        
        return {"notes": [note["content"] for note in notes]}
    except Exception as e:
        logger.error(f"Error getting notes: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# WEATHER ENDPOINT (Mock - richiede API esterna)
# ============================================================================

@api_router.get("/weather")
async def get_weather(city: str):
    """Ottiene meteo per una città (Mock)"""
    try:
        # Qui dovresti integrare un'API meteo reale come OpenWeatherMap
        # Per ora ritorniamo un messaggio mock
        
        # Se hai OPENAI_API_KEY, usa AI per rispondere
        if EMERGENT_LLM_KEY or OPENAI_API_KEY:
            api_key = EMERGENT_LLM_KEY or OPENAI_API_KEY
            
            prompt = f"Che tempo fa oggi a {city}? Rispondi in modo conciso in italiano (max 2 frasi)."
            
            chat = LlmChat(
                api_key=api_key,
                session_id="weather",
                system_message="Sei un assistente meteo. Fornisci informazioni sul tempo in modo conciso."
            ).with_model("openai", "gpt-4o-mini")
            
            response = await chat.send_message(UserMessage(text=prompt))
            return {"weather": response}
        
        return {
            "weather": f"Servizio meteo non configurato. Per informazioni su {city}, consulta un'app meteo."
        }
    except Exception as e:
        logger.error(f"Error getting weather: {str(e)}")
        return {"weather": "Impossibile ottenere informazioni sul meteo."}


# ============================================================================
# NEWS ENDPOINT (Mock - richiede API esterna)
# ============================================================================

@api_router.get("/news")
async def get_news(category: str = "general"):
    """Ottiene notizie (Mock)"""
    try:
        # Qui dovresti integrare un'API news reale come NewsAPI
        
        # Se hai OPENAI_API_KEY, usa AI per generare summary news
        if EMERGENT_LLM_KEY or OPENAI_API_KEY:
            api_key = EMERGENT_LLM_KEY or OPENAI_API_KEY
            
            prompt = f"Dammi le ultime 3 notizie di {category} in Italia. Rispondi in italiano, una frase per notizia."
            
            chat = LlmChat(
                api_key=api_key,
                session_id="news",
                system_message="Sei un assistente news. Fornisci notizie recenti in modo conciso."
            ).with_model("openai", "gpt-4o-mini")
            
            response = await chat.send_message(UserMessage(text=prompt))
            
            # Splitta per frasi
            news_items = [item.strip() for item in response.split('.') if item.strip()]
            
            return {"news": news_items[:3]}
        
        return {
            "news": [
                "Servizio notizie non configurato.",
                "Aggiungi una chiave API per ottenere notizie in tempo reale.",
            ]
        }
    except Exception as e:
        logger.error(f"Error getting news: {str(e)}")
        return {"news": ["Impossibile ottenere le notizie."]}


# ============================================================================
# HEALTH CHECK
# ============================================================================

@api_router.get("/")
async def root():
    return {
        "message": "JARVIS Backend is online",
        "status": "operational",
        "version": "2.0",
        "features": [
            "multi_ai_support",
            "phone_control",
            "messaging",
            "translation",
            "smart_assistance"
        ]
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
