import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from backend.app import app
from backend.database import get_db
from backend.models import Base


@pytest.fixture
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _record):
        connection.execute("PRAGMA foreign_keys=ON")

    Base.metadata.create_all(engine)

    def override_db():
        with Session(engine, expire_on_commit=False) as session:
            yield session

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    engine.dispose()


def test_package_and_cve_lifecycle(client):
    package = {"name": "example", "vendor": "Example vendor", "distribution_location": "https://pypi.org/project/example/", "description": "Example"}
    response = client.post("/packages", json=package)
    assert response.status_code == 201
    package_id = response.json()["id"]
    assert response.json()["vendor"] == "Example vendor"
    package["vendor"] = "Updated vendor"
    assert client.put(f"/packages/{package_id}", json=package).json()["vendor"] == "Updated vendor"
    assert client.post("/packages", json=package).status_code == 409
    cve = {"cve_id": "CVE-2025-1234", "package_id": package_id, "first_affected_version": "1.0", "first_fixed_version": None, "threat_level": "high"}
    response = client.post("/cves", json=cve)
    assert response.status_code == 201
    cve_id = response.json()["id"]
    assert client.post("/cves", json=cve).status_code == 409
    assert client.get(f"/cves?package_id={package_id}").json()[0]["cve_id"] == "CVE-2025-1234"
    cve["first_fixed_version"] = "1.1"
    assert client.put(f"/cves/{cve_id}", json=cve).json()["first_fixed_version"] == "1.1"
    assert client.delete(f"/packages/{package_id}").status_code == 204
    assert client.get(f"/cves/{cve_id}").status_code == 404


def test_validation_and_missing_package(client):
    assert client.post("/packages", json={"name": ""}).status_code == 422
    assert client.get("/packages/999").status_code == 404
    cve = {"cve_id": "CVE-2025-1234", "package_id": 999, "first_affected_version": "1.0", "threat_level": "high"}
    assert client.post("/cves", json=cve).status_code == 404
