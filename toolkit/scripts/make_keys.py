#!/usr/bin/env python3
"""
Generador portable de par de claves RSA-2048 PKCS#8 cifrado para Snowflake JWT (MCP).

Caracteristicas de seguridad:
- Solicita la passphrase de forma oculta via getpass (nunca en argumentos CLI ni disco).
- Usa BestAvailableEncryption (PBES2 / PBKDF2-HMAC-SHA256 / AES-256-CBC), compatible con Snowflake.
- No sobrescribe claves existentes salvo que se indique explicitamente --force.
"""

from __future__ import annotations

import argparse
import getpass
import os
import pathlib
import sys

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa


def parse_args() -> argparse.Namespace:
    default_dir = pathlib.Path.home() / ".snowflake" / "keys"
    parser = argparse.ArgumentParser(
        description="Genera rsa_key.p8 (PKCS#8 cifrada) y rsa_key.pub para Snowflake JWT."
    )
    parser.add_argument(
        "--output-dir",
        type=pathlib.Path,
        default=default_dir,
        help=f"Directorio destino para las claves (por defecto: {default_dir})",
    )
    parser.add_argument(
        "--key-size",
        type=int,
        default=2048,
        choices=(2048, 3072, 4096),
        help="Longitud de la clave RSA en bits (por defecto: 2048).",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Permite sobrescribir rsa_key.p8 y rsa_key.pub si ya existen.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    out_dir: pathlib.Path = args.output_dir.expanduser().resolve()
    priv_path = out_dir / "rsa_key.p8"
    pub_path = out_dir / "rsa_key.pub"

    if (priv_path.exists() or pub_path.exists()) and not args.force:
        print(
            f"Error: Ya existen claves en {out_dir}. Usa --force solo si deseas rotarlas/sobrescribirlas.",
            file=sys.stderr,
        )
        return 1

    p1 = getpass.getpass("Passphrase para rsa_key.p8: ")
    p2 = getpass.getpass("Confirma la passphrase: ")
    if not p1 or p1 != p2:
        print("Error: passphrase vacia o no coincide.", file=sys.stderr)
        return 1

    key = rsa.generate_private_key(public_exponent=65537, key_size=args.key_size)
    out_dir.mkdir(parents=True, exist_ok=True)

    priv_bytes = key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.BestAvailableEncryption(p1.encode("utf-8")),
    )
    pub_bytes = key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )

    priv_path.write_bytes(priv_bytes)
    pub_path.write_bytes(pub_bytes)

    # Restringe permisos POSIX cuando el SO lo soporta (Linux/macOS)
    if os.name != "nt":
        os.chmod(priv_path, 0o600)
        os.chmod(pub_path, 0o644)

    print(f"Claves RSA-{args.key_size} generadas correctamente en: {out_dir}")
    print(f"  - Privada (cifrada PKCS#8): {priv_path.name} ({len(priv_bytes)} bytes)")
    print(f"  - Publica (SPKI PEM):       {pub_path.name} ({len(pub_bytes)} bytes)")
    print("Siguiente paso: ejecuta export_pubkey_oneline.py para obtener el valor de RSA_PUBLIC_KEY.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
