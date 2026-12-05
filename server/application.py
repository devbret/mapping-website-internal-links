from flask import Flask
from flask_cors import CORS

from .api import api
from .frontend import frontend

app = Flask(__name__)
CORS(app)

app.register_blueprint(api)
app.register_blueprint(frontend)
