from sqlalchemy import ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Package(Base):
    __tablename__ = "package"
    __table_args__ = (UniqueConstraint("name", "distribution_location", name="uq_package_name_distribution"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    vendor: Mapped[str | None] = mapped_column(String(255))
    distribution_location: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    cves: Mapped[list["CVE"]] = relationship(back_populates="package", cascade="all, delete-orphan", passive_deletes=True)


class CVE(Base):
    __tablename__ = "cve"
    __table_args__ = (UniqueConstraint("cve_id", "package_id", "first_affected_version", name="uq_cve_package_affected"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    cve_id: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    package_id: Mapped[int] = mapped_column(ForeignKey("package.id", ondelete="CASCADE"), nullable=False, index=True)
    first_affected_version: Mapped[str] = mapped_column(String(255), nullable=False)
    first_fixed_version: Mapped[str | None] = mapped_column(String(255))
    threat_level: Mapped[str] = mapped_column(String(50), nullable=False)
    package: Mapped[Package] = relationship(back_populates="cves")
