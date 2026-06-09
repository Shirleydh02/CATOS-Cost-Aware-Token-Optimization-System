from datetime import datetime, timedelta, timezone
from jose import jwt


SECRET_KEY = "secret"
ALGO = "HS256"


def create_access_token(data: dict):
    data.update({"exp": datetime.now(timezone.utc) + timedelta(hours=1)})
    return jwt.encode(data, SECRET_KEY, algorithm=ALGO)