"""FastAPI backend with SQLite for the Hello World app."""

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import create_tables, get_db_connection


class MessageCreate(BaseModel):
    """Schema for creating a new message."""

    text: str


class MessageResponse(BaseModel):
    """Schema for a message response."""

    id: int
    text: str
    created_at: str


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Initialize database tables on startup."""
    create_tables()
    yield


app = FastAPI(title="Hello World API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/hello")
def hello() -> dict[str, str]:
    """Return a simple hello world greeting."""
    return {"message": "Hello, World! from FastAPI + SQLite"}


@app.get("/api/messages", response_model=list[MessageResponse])
def get_messages() -> list[dict[str, str | int]]:
    """Retrieve all messages from the database."""
    conn = get_db_connection()
    cursor = conn.execute("SELECT id, text, created_at FROM messages ORDER BY id DESC")
    messages = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return messages


@app.post("/api/messages", response_model=MessageResponse, status_code=201)
def create_message(message: MessageCreate) -> dict[str, str | int]:
    """Create a new message in the database."""
    if not message.text.strip():
        raise HTTPException(status_code=400, detail="Message text cannot be empty")
    conn = get_db_connection()
    cursor = conn.execute(
        "INSERT INTO messages (text) VALUES (?)", (message.text,)
    )
    conn.commit()
    new_message = conn.execute(
        "SELECT id, text, created_at FROM messages WHERE id = ?",
        (cursor.lastrowid,),
    ).fetchone()
    conn.close()
    return dict(new_message)


@app.delete("/api/messages/{message_id}", status_code=204)
def delete_message(message_id: int) -> None:
    """Delete a message by its ID."""
    conn = get_db_connection()
    result = conn.execute("DELETE FROM messages WHERE id = ?", (message_id,))
    conn.commit()
    if result.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Message not found")
    conn.close()
