import os

from app import create_app

app = create_app()

if __name__ == "__main__":
    # Debug mode lets anyone who reaches the debugger run code on your machine.
    # It is off unless you explicitly set FLASK_DEBUG=1 for local work.
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")