from urllib.parse import urlparse


def upload(client, name="menu.pdf", content=b"%PDF-1.4 menu", content_type="application/pdf"):
    return client.post("/api/files", files={"file": (name, content, content_type)})


def test_uploaded_file_is_served_at_the_returned_link(client):
    response = upload(client)

    assert response.status_code == 201
    link = response.json()["url"]
    served = client.get(urlparse(link).path)
    assert served.status_code == 200
    assert served.content == b"%PDF-1.4 menu"
    assert served.headers["content-type"] == "application/pdf"


def test_unknown_file_returns_404(client):
    assert client.get("/f/nope/menu.pdf").status_code == 404


def test_filename_cannot_escape_the_upload_folder(client, tmp_upload_dir):
    response = upload(client, name="../../evil.sh", content=b"echo hi")

    assert response.status_code == 201
    assert ".." not in response.json()["url"]
    assert not (tmp_upload_dir.parent / "evil.sh").exists()


def test_empty_file_is_rejected(client):
    assert upload(client, content=b"").status_code == 422


def test_file_over_the_size_limit_is_rejected(client, monkeypatch):
    monkeypatch.setenv("MAX_UPLOAD_MB", "1")

    response = upload(client, content=b"x" * (1024 * 1024 + 1))

    assert response.status_code == 413


def test_link_uses_public_url_when_configured(client, monkeypatch):
    monkeypatch.setenv("PUBLIC_URL", "https://qr.example.com/")

    link = upload(client).json()["url"]

    assert link.startswith("https://qr.example.com/f/")


def test_served_files_cannot_run_scripts_on_this_site(client):
    link = upload(client, name="page.html", content=b"<script>alert(1)</script>", content_type="text/html").json()["url"]

    served = client.get(urlparse(link).path)

    assert served.headers["content-security-policy"] == "sandbox"
    assert served.headers["x-content-type-options"] == "nosniff"


def test_rejected_upload_leaves_nothing_on_disk(client, tmp_upload_dir):
    upload(client, content=b"")

    assert list(tmp_upload_dir.iterdir()) == []
