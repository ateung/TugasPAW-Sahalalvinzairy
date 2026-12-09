from sqlalchemy import select

from api.database import SessionLocal
from api.models import Item, Kategori

KATEGORI = [
    {"nama": "Makanan", "slug": "makanan"},
    {"nama": "Minuman", "slug": "minuman"},
    {"nama": "Jajanan", "slug": "jajanan"},
]

ITEM = [
    ("Geprek Mba Uwa", "makanan", "Gerbang Pemda", 12_000, "08.00-21.00"),
    ("Geprek Afifah", "makanan", "Pertigaan depan Warung Tulang", 10_000, "08.00-13.00"),
    ("Jus Seger", "minuman", "Letter S Belwis", 10_000, "09.00-20.00"),
    ("Es Teh dan Jeruk Belwis", "minuman", "Sebelah Kost Bunda Hash", 7_000, "10.00-17.00"),
    ("Martabak Mesir", "jajanan", "Pertigaan Lapas", 18_000, "17.00-00.00"),
    ("Roti Bakar Syafira", "jajanan", "Gerbang Barat", 15_000, "17.00-22.00"),
    ("Makaroni Telor", "jajanan", "Embung A", 5_000, "16.00-21.00"),
    ("Es Teh Indonesia", "minuman", "Belakang PB Swalayan", 25_000, "08.00-21.00"),
    ("Telur Gunung Pakde", "jajanan", "Perempatan TVRI", 1_000, "16.00-20.30"),
    ("Bakso Bakar 123", "jajanan", "Depan PB Swalayan", 2_000, "15.45-21.00"),
]

with SessionLocal.begin() as session:
    categories = {
        category.slug: category
        for category in session.scalars(select(Kategori)).all()
    }
    for values in KATEGORI:
        if values["slug"] not in categories:
            category = Kategori(**values)
            session.add(category)
            categories[category.slug] = category
    session.flush()

    existing = set(
        session.execute(select(Item.judul, Item.alamat)).all()
    )
    for judul, slug, alamat, harga, jam_buka in ITEM:
        if (judul, alamat) not in existing:
            session.add(
                Item(
                    judul=judul,
                    kategori=categories[slug],
                    alamat=alamat,
                    harga_rata_rata=harga,
                    jam_buka=jam_buka,
                )
            )

print("Seed kategori dan item kuliner selesai.")
