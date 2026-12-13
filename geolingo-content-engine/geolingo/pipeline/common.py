from __future__ import annotations

import hashlib


def location_id(source: str, image_id: str) -> str:
    return "loc_" + hashlib.sha1(f"{source}:{image_id}".encode()).hexdigest()[:16]


def hamming_hex(a: str, b: str) -> int:
    return bin(int(a, 16) ^ int(b, 16)).count("1")
