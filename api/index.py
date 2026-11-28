import os
import sys
import sqlite3

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

if os.environ.get("VERCEL"):
    os.chdir("/tmp")
    _orig_connect = sqlite3.connect
    def _tmp_connect(database, *args, **kwargs):
        if isinstance(database, (str, os.PathLike)) and str(database) != ":memory:":
            database = os.path.join("/tmp", os.path.basename(str(database)))
        return _orig_connect(database, *args, **kwargs)
    sqlite3.connect = _tmp_connect

from server.main import app
