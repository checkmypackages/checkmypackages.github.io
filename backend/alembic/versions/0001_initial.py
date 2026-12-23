"""Create package and CVE tables.

Revision ID: 0001
Revises:
"""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "package",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("distribution_location", sa.Text(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.UniqueConstraint("name", "distribution_location", name="uq_package_name_distribution"),
    )
    op.create_index("ix_package_name", "package", ["name"])
    op.create_table(
        "cve",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("cve_id", sa.String(255), nullable=False),
        sa.Column("package_id", sa.Integer(), sa.ForeignKey("package.id", ondelete="CASCADE"), nullable=False),
        sa.Column("first_affected_version", sa.String(255), nullable=False),
        sa.Column("first_fixed_version", sa.String(255), nullable=True),
        sa.Column("threat_level", sa.String(50), nullable=False),
        sa.UniqueConstraint("cve_id", "package_id", "first_affected_version", name="uq_cve_package_affected"),
    )
    op.create_index("ix_cve_cve_id", "cve", ["cve_id"])
    op.create_index("ix_cve_package_id", "cve", ["package_id"])


def downgrade():
    op.drop_index("ix_cve_package_id", table_name="cve")
    op.drop_index("ix_cve_cve_id", table_name="cve")
    op.drop_table("cve")
    op.drop_index("ix_package_name", table_name="package")
    op.drop_table("package")
