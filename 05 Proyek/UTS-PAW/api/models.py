from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from api.database import Base


class Kategori(Base):
    __tablename__ = "kategori"
    __table_args__ = (
        CheckConstraint("length(trim(nama)) > 0", name="ck_kategori_nama_nonempty"),
        CheckConstraint("length(trim(slug)) > 0", name="ck_kategori_slug_nonempty"),
        UniqueConstraint("nama", name="uq_kategori_nama"),
        UniqueConstraint("slug", name="uq_kategori_slug"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), nullable=False)
    slug: Mapped[str] = mapped_column(String(60), nullable=False)
    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("length(trim(judul)) >= 3", name="ck_item_judul_min_length"),
        CheckConstraint("length(trim(alamat)) > 0", name="ck_item_alamat_nonempty"),
        CheckConstraint("harga_rata_rata >= 0", name="ck_item_harga_nonnegative"),
        Index("ix_item_kategori_id", "kategori_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    judul: Mapped[str] = mapped_column(String(120), nullable=False)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    alamat: Mapped[str] = mapped_column(String(255), nullable=False)
    harga_rata_rata: Mapped[int] = mapped_column(Integer, nullable=False)
    jam_buka: Mapped[str] = mapped_column(String(40), nullable=False)
    dibuat_pada: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    kategori: Mapped[Kategori] = relationship(back_populates="items")
