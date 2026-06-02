"""Lightweight launcher delegating to backend.app.create_app

This file preserves the original executable entrypoint for backwards
compatibility while the Flask implementation is refactored into
the `backend/` package.
"""

from backend.app import app
import os


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 3000))
    app.run(host="0.0.0.0", port=port, debug=False)
