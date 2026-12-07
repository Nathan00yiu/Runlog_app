function generateSampleRuns() {
    const now = new Date();
    const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return d.toISOString().split('T')[0];
    };

    return [
        {
            id: 'sample-1',
            isSample: true,
            title: 'West Kowloon Waterfront 5K',
            date: daysAgo(1),
            distanceKm: 5.12,
            durationSec: 1580,
            paceSecPerKm: 308,
            effort: 'Tempo',
            notes: 'Cool evening breeze along the harbour promenade. Felt smooth and steady.',
            waypoints: [
                [22.3012, 114.1565],
                [22.3005, 114.1618],
                [22.2974, 114.1686],
                [22.2936, 114.1725],
                [22.2965, 114.1778]
            ],
            pathCoords: [
                [22.3012, 114.1565],
                [22.3005, 114.1618],
                [22.2974, 114.1686],
                [22.2936, 114.1725],
                [22.2965, 114.1778]
            ]
        },
        {
            id: 'sample-2',
            isSample: true,
            title: 'Happy Valley Track Intervals',
            date: daysAgo(3),
            distanceKm: 6.40,
            durationSec: 1890,
            paceSecPerKm: 295,
            effort: 'Hard',
            notes: '6x800m repeats on the jogging track. Great session.',
            waypoints: [
                [22.2736, 114.1812],
                [22.2752, 114.1835],
                [22.2725, 114.1852],
                [22.2708, 114.1825],
                [22.2736, 114.1812]
            ],
            pathCoords: [
                [22.2736, 114.1812],
                [22.2752, 114.1835],
                [22.2725, 114.1852],
                [22.2708, 114.1825],
                [22.2736, 114.1812]
            ]
        },
        {
            id: 'sample-3',
            isSample: true,
            title: 'Kai Tak Promenade Easy Jog',
            date: daysAgo(5),
            distanceKm: 4.25,
            durationSec: 1480,
            paceSecPerKm: 348,
            effort: 'Easy',
            notes: 'Recovery run with zero watch pressure.',
            waypoints: [
                [22.3168, 114.2055],
                [22.3135, 114.2089],
                [22.3095, 114.2128],
                [22.3065, 114.2155]
            ],
            pathCoords: [
                [22.3168, 114.2055],
                [22.3135, 114.2089],
                [22.3095, 114.2128],
                [22.3065, 114.2155]
            ]
        }
    ];
}

function generateSampleRoutes() {
    return [
        {
            id: 'route-hk-1',
            name: 'Tsim Sha Tsui to Hung Hom Promenade',
            distanceKm: 3.45,
            mode: 'freehand',
            waypoints: [
                [22.2935, 114.1722],
                [22.2958, 114.1774],
                [22.2995, 114.1835],
                [22.3026, 114.1892]
            ]
        },
        {
            id: 'route-hk-2',
            name: 'Kowloon Park Morning Loop',
            distanceKm: 1.85,
            mode: 'freehand',
            waypoints: [
                [22.3016, 114.1705],
                [22.3025, 114.1691],
                [22.2991, 114.1693],
                [22.2989, 114.1714],
                [22.3016, 114.1705]
            ]
        }
    ];
}

function loadStorageData() {
    try {
        const rawRuns = localStorage.getItem(STORAGE_RUNS_KEY);
        const rawRoutes = localStorage.getItem(STORAGE_ROUTES_KEY);
        appState.cartoApiKey = (localStorage.getItem(STORAGE_CARTO_KEY) || '').trim();
        appState.googleClientId = (localStorage.getItem(STORAGE_GOOGLE_CLIENT_ID) || '').trim();

        const savedAutoSync = localStorage.getItem(STORAGE_AUTO_SYNC);
        appState.autoSyncEnabled = savedAutoSync === null ? true : savedAutoSync === 'true';

        const savedStyle = localStorage.getItem(STORAGE_MAP_STYLE);
        appState.currentMapStyle = CARTO_STYLES[savedStyle] ? savedStyle : 'voyager';
        appState.pendingMapStyle = appState.currentMapStyle;

        if (rawRuns === null) {
            appState.runs = generateSampleRuns();
            localStorage.setItem(STORAGE_RUNS_KEY, JSON.stringify(appState.runs));
        } else {
            appState.runs = JSON.parse(rawRuns) || [];
        }

        if (rawRoutes === null) {
            appState.savedRoutes = generateSampleRoutes();
            localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(appState.savedRoutes));
        } else {
            appState.savedRoutes = JSON.parse(rawRoutes) || [];
        }
    } catch (e) {
        console.error('Error loading localStorage:', e);
        appState.runs = [];
        appState.savedRoutes = [];
    }
}

function persistRunsLocal() {
    localStorage.setItem(STORAGE_RUNS_KEY, JSON.stringify(appState.runs));
}

function persistRoutesLocal() {
    localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(appState.savedRoutes));
}
