"""Add the package vendor.

Revision ID: 0002
Revises: 0001
"""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("package", sa.Column("vendor", sa.String(255), nullable=True))


def downgrade():
    op.drop_column("package", "vendor")
