"""Create kategori and item tables.

Revision ID: 0001_kategori_item
Revises:
"""

from alembic import op
import sqlalchemy as sa

revision = "0001_kategori_item"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "kategori",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("nama", sa.String(length=50), nullable=False),
        sa.Column("slug", sa.String(length=60), nullable=False),
        sa.CheckConstraint("length(trim(nama)) > 0", name="ck_kategori_nama_nonempty"),
        sa.CheckConstraint("length(trim(slug)) > 0", name="ck_kategori_slug_nonempty"),
        sa.UniqueConstraint("nama", name="uq_kategori_nama"),
        sa.UniqueConstraint("slug", name="uq_kategori_slug"),
    )
    op.create_table(
        "item",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("judul", sa.String(length=120), nullable=False),
        sa.Column("kategori_id", sa.Integer(), nullable=False),
        sa.Column("alamat", sa.String(length=255), nullable=False),
        sa.Column("harga_rata_rata", sa.Integer(), nullable=False),
        sa.Column("jam_buka", sa.String(length=40), nullable=False),
        sa.Column(
            "dibuat_pada",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.CheckConstraint("length(trim(judul)) >= 3", name="ck_item_judul_min_length"),
        sa.CheckConstraint("length(trim(alamat)) > 0", name="ck_item_alamat_nonempty"),
        sa.CheckConstraint("harga_rata_rata >= 0", name="ck_item_harga_nonnegative"),
        sa.ForeignKeyConstraint(
            ["kategori_id"], ["kategori.id"], ondelete="RESTRICT", name="fk_item_kategori_id_kategori"
        ),
    )
    op.create_index("ix_item_kategori_id", "item", ["kategori_id"])


def downgrade() -> None:
    op.drop_index("ix_item_kategori_id", table_name="item")
    op.drop_table("item")
    op.drop_table("kategori")
