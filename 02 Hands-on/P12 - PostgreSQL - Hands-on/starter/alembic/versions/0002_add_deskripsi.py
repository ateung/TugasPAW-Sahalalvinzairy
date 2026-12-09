"""Add an optional description to matkul.

Revision ID: 0002_add_deskripsi
Revises: 0001_initial_matkul
"""

from alembic import op
import sqlalchemy as sa

revision = "0002_add_deskripsi"
down_revision = "0001_initial_matkul"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("matkul", sa.Column("deskripsi", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("matkul", "deskripsi")
