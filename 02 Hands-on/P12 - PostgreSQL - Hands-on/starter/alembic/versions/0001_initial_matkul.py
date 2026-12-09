"""Create the matkul table.

Revision ID: 0001_initial_matkul
Revises:
"""

from alembic import op
import sqlalchemy as sa

revision = "0001_initial_matkul"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("kode", sa.String(length=12), nullable=False),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
        sa.CheckConstraint("sks BETWEEN 1 AND 6", name="ck_matkul_sks_range"),
        sa.UniqueConstraint("kode"),
    )


def downgrade() -> None:
    op.drop_table("matkul")
