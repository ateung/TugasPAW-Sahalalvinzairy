from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

KODE_UJI = "IF25-21050"

with Session(engine) as session:
    existing = session.scalar(select(Matkul).where(Matkul.kode == KODE_UJI))

    if existing:
        print(f"Sudah tersimpan: {existing.nama} ({existing.kode})")
    else:
        matkul = Matkul(
            kode=KODE_UJI,
            nama="Pemrograman Database",
            sks=3,
        )
        session.add(matkul)
        session.commit()
        print(f"Berhasil disimpan: {matkul.nama} ({matkul.kode})")
