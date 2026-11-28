import os
import sys
import shutil
import sqlite3
from pathlib import Path
from starlette.staticfiles import StaticFiles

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

    _orig_static_init = StaticFiles.__init__
    def _safe_static_init(self, *args, **kwargs):
        directory = kwargs.get("directory")
        if directory and not os.path.isdir(directory):
            kwargs["check_dir"] = False
        return _orig_static_init(self, *args, **kwargs)
    StaticFiles.__init__ = _safe_static_init

    _orig_connect = sqlite3.connect
    def _tmp_connect(database, *args, **kwargs):
        if isinstance(database, (str, os.PathLike)) and str(database) != ":memory:":
            database = os.path.join("/tmp", os.path.basename(str(database)))
        return _orig_connect(database, *args, **kwargs)
    sqlite3.connect = _tmp_connect

from server.main import app