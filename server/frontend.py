import os
import posixpath

from flask import Blueprint, abort, send_from_directory

from .data_store import DATA_FILE

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FRONTEND_FILES = {'index.html', 'main.js', 'main.css', 'dashboard.js', 'dashboard.css'}

FRONTEND_MODULE_PREFIX = 'js/'

frontend = Blueprint('frontend', __name__)

def is_frontend_module(filename):
    return (
        filename.startswith(FRONTEND_MODULE_PREFIX)
        and filename.endswith('.js')
        and posixpath.normpath(filename) == filename
    )

@frontend.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')

@frontend.route('/<path:filename>')
def frontend_file(filename):
    if filename == DATA_FILE:
        return send_from_directory(os.getcwd(), DATA_FILE)
    if filename not in FRONTEND_FILES and not is_frontend_module(filename):
        abort(404)
    return send_from_directory(BASE_DIR, filename)
