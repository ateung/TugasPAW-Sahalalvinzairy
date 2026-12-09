from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str
    slug: str


class ItemIn(BaseModel):
    judul: str = Field(min_length=3, max_length=120)
    kategori_id: int = Field(ge=1)
    alamat: str = Field(min_length=1, max_length=255)
    hargaRataRata: int = Field(ge=0)
    jamBuka: str = Field(min_length=3, max_length=40)

    @field_validator("judul", "alamat", "jamBuka", mode="before")
    @classmethod
    def rapikan_teks(cls, value):
        return value.strip() if isinstance(value, str) else value


class SaranKategoriIn(BaseModel):
    judul: str = Field(min_length=3, max_length=120)
    alamat: str = Field(min_length=1, max_length=255)

    @field_validator("judul", "alamat", mode="before")
    @classmethod
    def rapikan_teks(cls, value):
        return value.strip() if isinstance(value, str) else value


class SaranKategoriOut(BaseModel):
    kategori_id: int = Field(ge=1)
    alasan: str = Field(min_length=3, max_length=240)
    mode: Literal["ai", "tiruan"] = "ai"


class ItemOut(BaseModel):
    id: int
    judul: str
    kategori_id: int
    kategori: str
    alamat: str
    hargaRataRata: int
    jamBuka: str
