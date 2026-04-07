from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.note import Note
from app.models.user import User
from app.schemas import SearchQuery, SearchResult, NoteResponse
from app.services.auth import get_current_user
from app.services.embeddings import get_embedding, rank_notes_by_similarity

router = APIRouter()


@router.post("/", response_model=list[SearchResult])
async def semantic_search(
    body: SearchQuery,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Fetch all notes that have embeddings
    result = await db.execute(
        select(Note).where(
            Note.user_id == current_user.id,
            Note.embedding.is_not(None),
        )
    )
    notes = result.scalars().all()

    if not notes:
        return []

    query_embedding = get_embedding(body.query)
    ranked = rank_notes_by_similarity(
        query_embedding,
        [(note, note.embedding) for note in notes],
        limit=body.limit,
    )

    return [
        SearchResult(note=NoteResponse.model_validate(note), score=round(score, 4))
        for note, score in ranked
        if score > 0.2  # filter out irrelevant results
    ]
