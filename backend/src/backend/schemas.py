from pydantic import BaseModel, ConfigDict, Field


class PackageInput(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    vendor: str | None = Field(default=None, max_length=255)
    distribution_location: str = Field(min_length=1)
    description: str | None = None


class PackageRead(PackageInput):
    model_config = ConfigDict(from_attributes=True)
    id: int


class CVEInput(BaseModel):
    cve_id: str = Field(min_length=1, max_length=255)
    package_id: int = Field(gt=0)
    first_affected_version: str = Field(min_length=1, max_length=255)
    first_fixed_version: str | None = Field(default=None, max_length=255)
    threat_level: str = Field(min_length=1, max_length=50)


class CVERead(CVEInput):
    model_config = ConfigDict(from_attributes=True)
    id: int
