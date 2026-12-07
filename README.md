# RunLog — Modular Running Tracker

Organized multi-file structure so HTML, CSS, configuration, services, and UI views are cleanly separated.

## Folder Structure

```text
runlog-app/
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── app.js
    ├── config/
    │   ├── constants.js
    │   └── tailwind-config.js
    ├── services/
    │   ├── google-drive.js
    │   ├── routing.js
    │   └── storage.js
    └── ui/
        ├── history-view.js
        ├── map-view.js
        ├── routes-view.js
        ├── settings-modal.js
        └── toast.js
```

## Running Locally

Because Google Sign-In / OAuth requires HTTP/HTTPS (not `file://`), serve the folder with a local static server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8080` and add `http://localhost:8080` as an **Authorized JavaScript origin** in your Google Cloud Console Web Client ID.

## Github deploy:

https://nathan00yiu.github.io/Runlog_app/
