from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str


@lru_cache
def get_engine():
    return create_engine(Settings().database_url, pool_pre_ping=True)


def get_db():
    with sessionmaker(bind=get_engine(), expire_on_commit=False, class_=Session)() as session:
        yield session
