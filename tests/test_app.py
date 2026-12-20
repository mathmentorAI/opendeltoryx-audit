import re

from fastapi.testclient import TestClient

from opendeltoryx_audit.server import Evidence, create_app


def test_local_session(tmp_path):
    with TestClient(create_app(tmp_path), base_url="http://127.0.0.1") as c:
        assert c.get("/api/audits").status_code == 403
        assert c.get("/", headers={"Host": "external.test"}).status_code == 400
        token = re.search('name="session" content="([^"]+)', c.get("/").text)[1]
        c.headers["x-audit-session"] = token
        assert c.get("/api/audits").json() == []
        assert (
            c.post(
                "/api/audits", headers={"Origin": "https://external.test"}
            ).status_code
            == 403
        )
        assert c.get("/api/audits/missing").status_code == 404
        assert c.get("/assets/logo.png").status_code == 200
        assert (
            "private-value"
            not in c.post("/api/audits", json={"key": "private-value"}).text
        )
        settings = c.get("/api/settings").json()
        assert len(settings["examples"]) == 3
        for item in settings["examples"]:
            evidence = Evidence.model_validate(item)
            assert "receipts" not in item
            assert (
                evidence.group()
                == evidence.model_copy(
                    update={"claim": "other", "product": "second"}
                ).group()
            )
            assert (
                evidence.group()
                != evidence.model_copy(update={"sources": ["changed"]}).group()
            )
