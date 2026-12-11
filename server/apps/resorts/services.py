from io import BytesIO

import qrcode
import qrcode.image.svg
from django.conf import settings

from .models import Resort, ResortQRCode


def build_resort_qr_url(slug: str) -> str:
    base_url = getattr(settings, "PUBLIC_APP_BASE_URL", "http://localhost:5173").rstrip("/")
    return f"{base_url}/r/{slug}"


def ensure_resort_qr(resort: Resort, *, regenerate: bool = False) -> ResortQRCode:
    """Create or update a resort's QR code record using its stable public URL."""
    target_url = build_resort_qr_url(resort.slug)
    qr, created = ResortQRCode.objects.get_or_create(
        resort=resort,
        defaults={"target_url": target_url, "is_active": True},
    )
    if not created:
        qr.target_url = target_url
        if regenerate:
            qr.version += 1
            qr.is_active = True
        qr.save()
    return qr


def render_qr_bytes(target_url: str, fmt: str = "png") -> tuple[bytes, str]:
    """Generate PNG or SVG QR code bytes for the given URL."""
    fmt = fmt.lower()
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )
    qr.add_data(target_url)
    qr.make(fit=True)

    buffer = BytesIO()
    if fmt == "svg":
        image = qr.make_image(image_factory=qrcode.image.svg.SvgPathImage)
        image.save(buffer)
        return buffer.getvalue(), "image/svg+xml"

    image = qr.make_image(fill_color="black", back_color="white")
    image.save(buffer, format="PNG")
    return buffer.getvalue(), "image/png"
