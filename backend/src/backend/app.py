from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import CVE, Package
from backend.schemas import CVERead, PackageRead

app = FastAPI(title="Check My Packages API")
DB = Annotated[Session, Depends(get_db)]


def save(db: Session, item):
    db.add(item)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A record with the same identifying fields already exists.",
        ) from exc
    db.refresh(item)
    return item


def get_or_404(db: Session, model, item_id: int | str):
    item = db.get(model, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Record not found")
    return item


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/packages", response_model=list[PackageRead])
def list_packages(db: DB):
    return db.scalars(select(Package).order_by(Package.id)).all()


@app.get("/packages/{package_name}", response_model=PackageRead)
def read_package(package_name: str, db: DB):
    return get_or_404(db, Package, package_name)


@app.get("/cves", response_model=list[CVERead])
def list_cves(db: DB, package_id: int | None = None):
    query = select(CVE).order_by(CVE.id)
    if package_id is not None:
        query = query.where(CVE.package_id == package_id)
    return db.scalars(query).all()
