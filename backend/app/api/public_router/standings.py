from fastapi import APIRouter
from app.db.session import SessionDep
from app.schemas.standings import StandingsResponse
from app.services.standings import get_standings_by_id, get_standings, get_standings_current_season

router = APIRouter(prefix="/api/v1/standings")

@router.get("/", response_model=list[StandingsResponse])
async def get_standings_endpoint(
    db: SessionDep
):
    """
    Получение всех данных таблицы standings
    """
    return await get_standings(db)

@router.get("/current-season", response_model=list[StandingsResponse])
async def get_standings_current_season_endpoint(
    db: SessionDep
):
    """
    Получение всех данных таблицы standings
    """
    return await get_standings_current_season(db)


@router.get("/{id}", response_model=StandingsResponse)
async def get_standings_by_id_endpoint(
    db: SessionDep,
    id: int
):
    """
    Получение данных таблицы standings по id
    """
    return await get_standings_by_id(db, id)
