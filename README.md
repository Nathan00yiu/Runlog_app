```python
updated_readme = """# RunLog — Modular Running Tracker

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

Then open `http://localhost:8000` and add `http://localhost:8000` as an **Authorized JavaScript origin** in your Google Cloud Console Web Client ID.

## GitHub Deploy

https://nathan00yiu.github.io/Runlog_app/

## Getting a CARTO Basemaps API Key

CARTO requires an API key on basemap tile requests (`basemaps.cartocdn.com`), and provides a free tier for non-commercial personal projects (up to 5M tile requests/month) without needing a full CARTO platform account.

1. Go to **[carto.com/basemaps/apikey](https://carto.com/basemaps/apikey/)** (or sign in to **[dashboard.basemaps.carto.com](https://dashboard.basemaps.carto.com/)** via magic sign-in link).
2. Fill in the request form with your **email address**, **name/organization**, and whether your project is **non-commercial** or **commercial**.
3. Configure **Allowed Referer hosts** if restricting the key:
* Add your deployed domain (e.g., `nathan00yiu.github.io`) for the live site.
* Note that CARTO recommends using a **separate key** for `localhost` / `127.0.0.1` rather than mixing local hosts and public sites on the same key (enter hostnames without ports; `[::1]` is not supported).


4. Accept the CARTO Basemaps Terms and Conditions (keep CARTO and OpenStreetMap attribution visible on the map) and submit to receive your key by email.
5. In **RunLog**, open **Map & Google Account Sync** (the gear icon or top-left pill), paste your key into **CARTO Basemaps API Key**, choose your basemap style (**Voyager**, **Positron**, or **Dark Matter**), and tap **Save & Apply Settings**.
* *Tip:* If tiles still show an API key notice after saving, hard-refresh the page or test in a private/incognito window to bypass cached tiles, and verify the key is copied with its exact casing.
"""



with open("README.md", "w", encoding="utf-8") as f:
f.write(updated_readme)

with open("runlog-app/README.md", "w", encoding="utf-8") as f:
f.write(updated_readme)

print("Updated README.md successfully.")

```

```text?code_stdout&code_event_index=1
Updated README.md successfully.


```

Here is the updated `README.md` with step-by-step instructions on how to request and configure a CARTO Basemaps API key for **RunLog**:

```markdown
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

Then open `http://localhost:8000` and add `http://localhost:8000` as an **Authorized JavaScript origin** in your Google Cloud Console Web Client ID.

## GitHub Deploy

https://nathan00yiu.github.io/Runlog_app/

## Getting a CARTO Basemaps API Key

CARTO requires an API key on basemap tile requests (`basemaps.cartocdn.com`), and provides a free tier for non-commercial personal projects (up to 5M tile requests/month) without needing a full CARTO platform account.

1. Go to **[carto.com/basemaps/apikey](https://carto.com/basemaps/apikey/)** (or sign in to **[dashboard.basemaps.carto.com](https://dashboard.basemaps.carto.com/)** via magic sign-in link).
2. Fill in the request form with your **email address**, **name/organization**, and whether your project is **non-commercial** or **commercial**.
3. Configure **Allowed Referer hosts** if restricting the key:
* Add your deployed domain (e.g., `nathan00yiu.github.io`) for the live site.
* Note that CARTO recommends using a **separate key** for `localhost` / `127.0.0.1` rather than mixing local hosts and public sites on the same key (enter hostnames without ports; `[::1]` is not supported).


4. Accept the CARTO Basemaps Terms and Conditions (keep CARTO and OpenStreetMap attribution visible on the map) and submit to receive your key by email.
5. In **RunLog**, open **Map & Google Account Sync** (the gear icon or top-left pill), paste your key into **CARTO Basemaps API Key**, choose your basemap style (**Voyager**, **Positron**, or **Dark Matter**), and tap **Save & Apply Settings**.
* *Tip:* If tiles still show an API key notice after saving, hard-refresh the page or test in a private/incognito window to bypass cached tiles, and verify the key is copied with its exact casing.



