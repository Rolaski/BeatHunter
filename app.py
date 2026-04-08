import webbrowser
import threading
from backend.server import create_app

app = create_app()


def open_browser():
    webbrowser.open("http://localhost:5050")


if __name__ == "__main__":
    threading.Timer(1.5, open_browser).start()
    print("BeatHunter starting at http://localhost:5050")
    app.run(debug=False, port=5050)
