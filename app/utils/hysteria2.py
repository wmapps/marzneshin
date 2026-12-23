import re
from dataclasses import dataclass

from v2share import V2Data


def parse_pin(value: str) -> str | None:
    """
    SHA-256 of the server certificate as lowercase hex, None when empty.
    Accepts the colon separated form that openssl prints.
    """
    pin = value.strip().replace(":", "").lower()
    if not pin:
        return None
    if not re.fullmatch("[0-9a-f]{64}", pin):
        raise ValueError("HYSTERIA2_PIN_SHA256 is not a SHA-256 in hex")
    return pin


@dataclass
class PinnedV2Data(V2Data):
    """V2Data whose hysteria2 share link pins the server certificate."""

    pin_sha256: str | None = None

    def to_link(self):
        link = super().to_link()
        if self.protocol != "hysteria2" or not self.pin_sha256:
            return link
        base, _, remark = link.rpartition("#")
        return f"{base}&pinSHA256={self.pin_sha256}#{remark}"
