#!/usr/bin/env python3
"""
Extrae el cuerpo Base64 en una sola linea de rsa_key.pub (sin cabeceras PEM)
listo para pegar en Snowflake: ALTER/CREATE USER ... RSA_PUBLIC_KEY = '<salida>'.
"""

from __future__ import annotations

import argparse
import pathlib
import sys


def main() -> int:
    default_pub = pathlib.Path.home() / ".snowflake" / "keys" / "rsa_key.pub"
    parser = argparse.ArgumentParser(
        description="Imprime rsa_key.pub en una sola linea sin cabeceras BEGIN/END."
    )
    parser.add_argument(
        "--pub-key",
        type=pathlib.Path,
        default=default_pub,
        help=f"Ruta a rsa_key.pub (por defecto: {default_pub})",
    )
    args = parser.parse_args()
    pub_path: pathlib.Path = args.pub_key.expanduser().resolve()

    if not pub_path.exists():
        print(f"Error: No se encontro la clave publica en {pub_path}", file=sys.stderr)
        return 1

    lines = pub_path.read_text(encoding="utf-8").splitlines()
    body = "".join(line.strip() for line in lines if line.strip() and not line.startswith("-----"))
    if not body:
        print("Error: El archivo no contiene un bloque PEM valido.", file=sys.stderr)
        return 1

    print(body)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
