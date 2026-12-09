from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul


with Session(engine) as session:
    statement = (
        select(Matkul)
        .where(Matkul.sks == 3)
        .order_by(Matkul.nama)
    )
    for matkul in session.scalars(statement):
        print(f"{matkul.nama} | {matkul.kode} | {matkul.sks} SKS")
