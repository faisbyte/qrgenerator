import io

import zxingcpp
from PIL import Image


def decode_png(data: bytes) -> str:
    image = Image.open(io.BytesIO(data))
    results = zxingcpp.read_barcodes(image)
    assert results, "no QR code found in image"
    return results[0].text
