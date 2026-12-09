from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(db: Session = Depends(get_db)):
    statement = select(Matkul).order_by(Matkul.nama)
    return db.scalars(statement).all()


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah_matkul(matkul: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul.id).where(Matkul.kode == matkul.kode)) is not None:
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    data = Matkul(**matkul.model_dump())
    db.add(data)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada") from exc
    db.refresh(data)
    return data


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, matkul: MatkulIn, db: Session = Depends(get_db)):
    data = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if data is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    if matkul.kode != kode:
        raise HTTPException(
            status_code=400,
            detail="Kode pada body harus sama dengan kode di URL",
        )

    for field, value in matkul.model_dump().items():
        setattr(data, field, value)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada") from exc
    db.refresh(data)
    return data


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_matkul(kode: str, db: Session = Depends(get_db)) -> Response:
    data = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if data is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    db.delete(data)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
