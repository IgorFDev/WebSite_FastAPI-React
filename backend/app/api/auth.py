import select
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta, datetime, UTC
from app.db.session import get_db
from app.models.models import Admin, RefreshToken
from app.schemas.token import Token, RefreshToken as RefreshTokenSchema
from app.core.security import (
    verify_password,
    create_access_token,
    create_refresh_token
)

from app.core.config import JwtSettings

jwt_settings = JwtSettings()

router = APIRouter(prefix="/api/v1/admins/auth")


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
):
    """
    Аутентификация пользователя.
    Возвращает access и refresh токены.
    """

    admin = await db.execute(select(Admin).where(Admin.email == form_data.username))
    admin = admin.scalar()
    if not admin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Админ с таким email не существует"
        )
    
    if not verify_password(form_data.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Неверный пароль"
        )
    
    access_token = create_access_token(data={"sub": str(admin.id)})
    refresh_token = create_refresh_token()
    
    # Сохраняем refresh токен в базу
    expires_at = datetime.now(UTC) + timedelta(days=jwt_settings.REFRESH_TOKEN_EXPIRE_DAYS)
    db_refresh_token = RefreshToken(
        admin_id=admin.id,
        token=refresh_token,
        expires_at=expires_at
    )
    db.add(db_refresh_token)
    await db.commit()
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_token_data: RefreshTokenSchema,
    db: AsyncSession = Depends(get_db)
):
    """
    Обновление access токена с помощью refresh токена.
    """
    
    # Проверяем refresh токен в базе
    db_refresh_token = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token == refresh_token_data.refresh_token,
            RefreshToken.expires_at > datetime.now(UTC)
        )
    )
    db_refresh_token = db_refresh_token.scalar()
    
    if not db_refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный или истекший refresh токен"
        )
    
    # Создаем новый access токен
    access_token = create_access_token(data={"sub": str(db_refresh_token.admin_id)})
    
    # Создаем новый refresh токен
    new_refresh_token = create_refresh_token()
    expires_at = datetime.now(UTC) + timedelta(days=jwt_settings.REFRESH_TOKEN_EXPIRE_DAYS)
    
    # Обновляем токен в базе
    db_refresh_token.token = new_refresh_token
    db_refresh_token.expires_at = expires_at
    await db.commit()
    
    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


@router.post("/logout")
async def logout(
    refresh_token_data: RefreshTokenSchema,
    db: AsyncSession = Depends(get_db)
):
    """
    Выход из системы - удаление refresh токена.
    """
    
    # Удаляем refresh токен из базы
    db_refresh_token = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token == refresh_token_data.refresh_token
        )
    )
    db_refresh_token = db_refresh_token.scalar()
    
    if db_refresh_token:
        await db.delete(db_refresh_token)
        await db.commit()
    
    return {"message": "Успешный выход из системы"}

