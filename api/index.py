import os
import sys
import shutil
import sqlite3
from pathlib import Path
from fastapi import FastAPI

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

if os.environ.get("VERCEL"):
    os.chdir("/tmp")
    src_db = os.path.join(ROOT_DIR, "data", "egypt_in_travel.db")
    dst_db = os.path.join("/tmp", "egypt_in_travel.db")
    if os.path.exists(src_db) and not os.path.exists(dst_db):
        shutil.copy2(src_db, dst_db)

    _orig_mkdir = Path.mkdir
    def _safe_mkdir(self, *args, **kwargs):
        try:
            return _orig_mkdir(self, *args, **kwargs)
        except OSError:
            pass
    Path.mkdir = _safe_mkdir

    _orig_mount = FastAPI.mount
    def _skip_root_mount(self, path, *args, **kwargs):
        if path == "/":
            return
        return _orig_mount(self, path, *args, **kwargs)
    FastAPI.mount = _skip_root_mount

    _orig_connect = sqlite3.connect
    def _tmp_connect(database, *args, **kwargs):
        if isinstance(database, (str, os.PathLike)) and str(database) != ":memory:":
            database = os.path.join("/tmp", os.path.basename(str(database)))
        return _orig_connect(database, *args, **kwargs)
    sqlite3.connect = _tmp_connect

from server.main import app as fastapi_app

async def app(scope, receive, send):
    if scope["type"] == "http":
        new_scope = dict(scope)
        new_scope["root_path"] = ""
        path = new_scope.get("path", "")
        if path == "/api/index.py" or path.startswith("/api/index.py/"):
            path = path[len("/api/index.py"):] or "/"
        if not path.startswith("/api/"):
            path = "/api" + (path if path.startswith("/") else "/" + path)
        new_scope["path"] = path
        await fastapi_app(new_scope, receive, send)
        return
    await fastapi_app(scope, receive, send)