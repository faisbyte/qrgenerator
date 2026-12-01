import pytest

from tests.helpers import decode_png


def test_png_qr_decodes_to_the_given_link(client):
    response = client.get("/api/qr", params={"data": "https://example.com/menu"})

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert decode_png(response.content) == "https://example.com/menu"


def test_svg_format_returns_an_svg_image(client):
    response = client.get("/api/qr", params={"data": "https://example.com", "format": "svg"})

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/svg+xml"
    assert response.text.lstrip().startswith(("<?xml", "<svg"))


@pytest.mark.parametrize(
    "data",
    [
        pytest.param("   ", id="blank"),
        pytest.param("x" * 2001, id="over-length-limit"),
        pytest.param("😀" * 1000, id="multibyte-overflows-qr-capacity"),
    ],
)
def test_unencodable_data_is_rejected(client, data):
    response = client.get("/api/qr", params={"data": data})

    assert response.status_code == 422


def test_qr_images_can_be_cached_by_the_cdn(client):
    response = client.get("/api/qr", params={"data": "https://example.com"})

    assert response.headers["cache-control"] == "public, max-age=31536000, immutable"
