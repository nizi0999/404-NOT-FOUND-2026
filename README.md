# Feedme

Open this folder in VS Code and press F5 (Open Feedme in Chrome). The Serve Feedme task starts the local SQLite backend and Chrome opens http://127.0.0.1:8000/. Stop the task to shut down the server.

Alternatively, with Node.js 24 installed, run `node server.cjs` in this directory and visit the same address. On Windows the batch launcher runs this command.

The server reads recipes and ingredient quantities from Feedme.db and saves pantry changes and used/wasted activity there. Feedme.sql is the original database seed, not a script to rerun on an existing kitchen. Profile and display preferences remain in browser storage. The server listens only on this computer.

Opening index.html directly still runs the offline browser-storage version; it does not modify SQLite. Existing file-mode pantry data is not automatically imported or deleted.
