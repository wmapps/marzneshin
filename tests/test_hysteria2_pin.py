import pytest

from app.db.models import InboundHost
from app.models.proxy import InboundHostFingerprint, InboundHostSecurity
from app.utils import share
from app.utils.hysteria2 import PinnedV2Data, parse_pin

PIN = "ab" * 32


def link(protocol="hysteria2", **kwargs):
    return PinnedV2Data(
        protocol,
        "my host",
        "192.0.2.1",
        443,
        password="secret",
        sni="example.com",
        allow_insecure=True,
        **kwargs,
    ).to_link()


def test_pin_is_added_before_the_remark():
    assert link(pin_sha256=PIN) == (
        "hysteria2://secret@192.0.2.1:443"
        f"?sni=example.com&insecure=1&pinSHA256={PIN}#my%20host"
    )


def test_link_without_pin_is_unchanged():
    assert link() == (
        "hysteria2://secret@192.0.2.1:443"
        "?sni=example.com&insecure=1#my%20host"
    )


def test_other_protocols_carry_no_pin():
    assert "pinSHA256" not in link("trojan", pin_sha256=PIN)


def test_panel_links_carry_the_configured_pin(monkeypatch):
    monkeypatch.setattr(share, "HYSTERIA2_PIN", PIN)
    host = InboundHost(
        remark="hy2",
        address="192.0.2.1",
        port=443,
        sni="example.com",
        host_protocol="hysteria2",
        password="secret",
        security=InboundHostSecurity.inbound_default,
        fingerprint=InboundHostFingerprint.none,
        allowinsecure=True,
    )

    config = share.create_config(host, "0" * 32, {}, "salt", 1)

    assert f"&pinSHA256={PIN}#" in config.to_link()


def test_openssl_fingerprint_is_normalized():
    assert parse_pin(":".join(["AB"] * 32)) == PIN


def test_empty_value_means_no_pin():
    assert parse_pin("") is None


@pytest.mark.parametrize("value", ["abcd", "zz" * 32, PIN + "00"])
def test_invalid_pin_is_rejected(value):
    with pytest.raises(ValueError):
        parse_pin(value)
