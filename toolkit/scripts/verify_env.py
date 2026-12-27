#!/usr/bin/env python3
"""
Verificador pre-vuelo del entorno local para el puente MCP (agy <-> Snowflake).
Nunca imprime valores de secretos ni el contenido de claves privadas.
"""

from __future__ import annotations

import importlib
import json
import os
import pathlib
import shutil
import sys

REQUIRED_MODULES = [
    "cryptography",
    "mcp_server_snowflake",
    "snowflake.connector",
    "sqlglot",
    "yaml",
]

FORBIDDEN_SECRET_KEYS = {
    "SNOWFLAKE_PRIVATE_KEY_FILE_PWD",
    "SNOWFLAKE_PASSWORD",
    "AWS_SECRET_ACCESS_KEY",
    "AWS_SECRET_KEY",
}


def check_python() -> bool:
    ok = sys.version_info >= (3, 11)
    print(f"[{'OK' if ok else 'FAIL'}] Python {sys.version.split()[0]} (minimo requerido: 3.11)")
    return ok


def check_modules() -> bool:
    all_ok = True
    for mod in REQUIRED_MODULES:
        try:
            importlib.import_module(mod)
            print(f"[OK] Modulo Python disponible: {mod}")
        except ImportError:
            print(f"[FAIL] Modulo Python faltante: {mod}")
            all_ok = False
    return all_ok


def check_binaries() -> bool:
    all_ok = True
    for binary in ("agy", "snowflake-labs-mcp"):
        found = shutil.which(binary)
        if found:
            print(f"[OK] Binario encontrado: {binary} -> {found}")
        else:
            print(f"[WARN] Binario no encontrado en PATH: {binary}")
            all_ok = False
    return all_ok


def check_keys_and_yaml() -> bool:
    keys_dir = pathlib.Path.home() / ".snowflake" / "keys"
    priv = keys_dir / "rsa_key.p8"
    pub = keys_dir / "rsa_key.pub"
    cfg = keys_dir / "snowflake_mcp_service_config.yaml"
    all_ok = True

    for path, label in ((priv, "Clave privada PKCS#8"), (pub, "Clave publica PEM"), (cfg, "Politica YAML MCP")):
        if path.exists():
            print(f"[OK] {label}: {path} ({path.stat().st_size} bytes)")
        else:
            print(f"[WARN] Falta {label}: {path}")
            all_ok = False

    if cfg.exists():
        import yaml

        data = yaml.safe_load(cfg.read_text(encoding="utf-8"))
        perms = {}
        for item in data.get("sql_statement_permissions", []):
            if isinstance(item, dict):
                perms.update(item)
        destructive = [k for k in ("Drop", "Delete", "TruncateTable", "Alter", "Grant", "Revoke") if perms.get(k)]
        if destructive:
            print(f"[WARN] Permisos destructivos activos en YAML: {destructive}")
        else:
            mode = "CONTROLLED_DDL (Create=true)" if perms.get("Create") else "STRICT_READONLY (Create=false)"
            print(f"[OK] Politica SQL YAML valida -> modo: {mode}")

    return all_ok


def check_mcp_config() -> bool:
    cfg_path = pathlib.Path.home() / ".gemini" / "config" / "mcp_config.json"
    if not cfg_path.exists():
        print(f"[WARN] No existe configuracion global aun: {cfg_path}")
        return False

    raw = cfg_path.read_text(encoding="utf-8")
    parsed = json.loads(raw)
    leaked = [k for k in FORBIDDEN_SECRET_KEYS if k in raw]
    if leaked:
        print(f"[FAIL] Posible secreto detectado en {cfg_path}: {leaked}")
        return False

    servers = parsed.get("mcpServers", {})
    sf = servers.get("snowflake-labs-mcp")
    if not sf:
        print(f"[WARN] No hay entrada 'snowflake-labs-mcp' en {cfg_path}")
        return False

    disabled = bool(sf.get("disabled", False))
    print(f"[OK] mcp_config.json sin secretos detectados (snowflake-labs-mcp disabled={disabled})")
    print(f"[INFO] Variable RAM SNOWFLAKE_PRIVATE_KEY_FILE_PWD cargada={bool(os.environ.get('SNOWFLAKE_PRIVATE_KEY_FILE_PWD'))}")
    return True


def main() -> int:
    results = [
        check_python(),
        check_modules(),
        check_binaries(),
        check_keys_and_yaml(),
        check_mcp_config(),
    ]
    return 0 if all(results[:2]) else 1


if __name__ == "__main__":
    raise SystemExit(main())
