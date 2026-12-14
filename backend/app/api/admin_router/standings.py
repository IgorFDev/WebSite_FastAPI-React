from fastapi import APIRouter
from app.db.session import SessionDep
from app.schemas.standings import StandingsCreate, StandingsUpdate, StandingsResponse
from app.services.standings import create_standings, update_standings, delete_standings, get_standings_by_id
from app.core.permissions import AdminDep

router = APIRouter(prefix="/api/v1/standings")

@router.post("/", response_model=StandingsResponse)
async def create_standing_endpoint(
    db: SessionDep,
    admin: AdminDep,
    standing: StandingsCreate
    
):
    """
    Создание новой турнирной таблицы
    """
    return await create_standings(db, standing)

@router.get("/{standing_id}", response_model=StandingsResponse)
async def get_standing_endpoint(
    db: SessionDep,
    admin: AdminDep,
    standing_id: int
):
    """
    Получение турнирной таблицы по ID
    """
    return await get_standings_by_id(db, standing_id)

@router.patch("/{standing_id}", response_model=StandingsResponse)
async def update_standing_endpoint(
    db: SessionDep,
    admin: AdminDep,
    standing_id: int,
    standing: StandingsUpdate
):
    """
    Обновление турнирной таблицы
    """
    return await update_standings(db, standing_id, standing)

@router.delete("/{standing_id}")
async def delete_standing_endpoint(
    db: SessionDep,
    admin: AdminDep,
    standing_id: int
):
    """
    Удаление турнирной таблицы
    """
    return await delete_standings(db, standing_id)

