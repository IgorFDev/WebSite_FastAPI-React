from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from datetime import timedelta
from app.core.config import settings
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

router = APIRouter(prefix="/api/v1/application", tags=["application"])


class ApplicationCreate(BaseModel):
    fullname: str
    phone: str
    gender: str
    age: int
    height: int
    message: str | None = None


@router.post("/submit")
async def submit_application(application: ApplicationCreate):
    """
    Отправка заявки в команду на email клуба
    """
    try:
        # Создаем email сообщение
        msg = MIMEMultipart()
        msg['From'] = settings.SMTP_FROM
        msg['To'] = settings.SMTP_TO
        msg['Subject'] = f"Новая заявка в команду от {application.fullname}"

        # Формируем тело письма
        body = f"""
        Новая заявка в команду:
        
        Полное имя: {application.fullname}
        Телефон: {application.phone}
        Пол: {application.gender}
        Возраст: {application.age}
        Рост: {application.height}

        Сообщение:
        {application.message if application.message else 'Без сообщения'}
        """

        msg.attach(MIMEText(body, 'plain', 'utf-8'))

        # Отправляем email
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)

        return {"message": "Заявка успешно отправлена"}

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Ошибка при отправке заявки: {str(e)}"
        )