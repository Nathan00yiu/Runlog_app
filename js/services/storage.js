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
        },
        {
            id: 'sample-past-4',
            isSample: true,
            title: 'Kowloon Tsai Park Aerobic Base',
            date: daysAgo(12),
            distanceKm: 7.80,
            durationSec: 2570,
            paceSecPerKm: 329,
            effort: 'Easy',
            notes: 'Steady past aerobic run around Kowloon City & Kowloon Tsai.',
            waypoints: [
                [22.3335, 114.1855],
                [22.3358, 114.1882],
                [22.3318, 114.1895],
                [22.3335, 114.1855]
            ],
            pathCoords: [
                [22.3335, 114.1855],
                [22.3358, 114.1882],
                [22.3318, 114.1895],
                [22.3335, 114.1855]
            ]
        },
        {
            id: 'sample-past-5',
            isSample: true,
            title: 'Shing Mun River 10K Progression',
            date: daysAgo(21),
            distanceKm: 10.05,
            durationSec: 3120,
            paceSecPerKm: 310,
            effort: 'Tempo',
            notes: 'Past 10K progression finishing strong in the final 3 km.',
            waypoints: [
                [22.3822, 114.1875],
                [22.3865, 114.1912],
                [22.3912, 114.1948]
            ],
            pathCoords: [
                [22.3822, 114.1875],
                [22.3865, 114.1912],
                [22.3912, 114.1948]
            ]
        },
        {
            id: 'sample-past-6',
            isSample: true,
            title: 'Bowen Road Fitness Trail Out-and-Back',
            date: daysAgo(35),
            distanceKm: 8.60,
            durationSec: 3095,
            paceSecPerKm: 360,
            effort: 'Hard',
            notes: 'Past hill-undulating trail effort above Mid-Levels.',
            waypoints: [
                [22.2738, 114.1615],
                [22.2725, 114.1695],
                [22.2715, 114.1775]
            ],
            pathCoords: [
                [22.2738, 114.1615],
                [22.2725, 114.1695],
                [22.2715, 114.1775]
            ]
        }
    ];
}

function generateSampleRoutes() {
    return [
        {
            id: 'sample-route-1',
            isSample: true,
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
            id: 'sample-route-2',
            isSample: true,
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
        },
        {
            id: 'sample-route-3',
            isSample: true,
            name: 'Kai Tak Sports Park & Runway Waterfront',
            distanceKm: 5.20,
            mode: 'freehand',
            waypoints: [
                [22.3302, 114.1985],
                [22.3235, 114.2038],
                [22.3145, 114.2088],
                [22.3065, 114.2155]
            ]
        },
        {
            id: 'sample-route-4',
            isSample: true,
            name: 'West Kowloon Cultural District Harbour 5K',
            distanceKm: 5.05,
            mode: 'freehand',
            waypoints: [
                [22.3012, 114.1565],
                [22.2998, 114.1615],
                [22.2968, 114.1678],
                [22.3012, 114.1565]
            ]
        },
        {
            id: 'sample-route-5',
            isSample: true,
            name: 'Kowloon Tsai Park & Broadcast Drive Loop',
            distanceKm: 2.65,
            mode: 'freehand',
            waypoints: [
                [22.3335, 114.1855],
                [22.3362, 114.1878],
                [22.3320, 114.1892],
                [22.3335, 114.1855]
            ]
        },
        {
            id: 'sample-route-6',
            isSample: true,
            name: 'Happy Valley Racecourse Outer Track',
            distanceKm: 3.80,
            mode: 'freehand',
            waypoints: [
                [22.2736, 114.1812],
                [22.2756, 114.1838],
                [22.2718, 114.1854],
                [22.2702, 114.1822],
                [22.2736, 114.1812]
            ]
        },
        {
            id: 'sample-route-7',
            isSample: true,
            name: 'Wan Chai to Causeway Bay Harbourfront',
            distanceKm: 4.10,
            mode: 'freehand',
            waypoints: [
                [22.2818, 114.1735],
                [22.2826, 114.1795],
                [22.2838, 114.1855],
                [22.2825, 114.1915]
            ]
        },
        {
            id: 'sample-route-8',
            isSample: true,
            name: 'Shing Mun River Flat Tempo Stretch',
            distanceKm: 6.50,
            mode: 'freehand',
            waypoints: [
                [22.3820, 114.1872],
                [22.3868, 114.1910],
                [22.3915, 114.1945],
                [22.3962, 114.1982]
            ]
        },
        {
            id: 'sample-route-9',
            isSample: true,
            name: 'Ma On Shan Waterfront Promenade',
            distanceKm: 7.20,
            mode: 'freehand',
            waypoints: [
                [22.4235, 114.2315],
                [22.4272, 114.2368],
                [22.4310, 114.2425]
            ]
        },
        {
            id: 'sample-route-10',
            isSample: true,
            name: 'Bowen Road Scenic Trail Out-and-Back',
            distanceKm: 8.40,
            mode: 'freehand',
            waypoints: [
                [22.2738, 114.1615],
                [22.2726, 114.1695],
                [22.2716, 114.1775]
            ]
        }
    ];
}

function loadStorageData() {
    try {
        const rawRuns = localStorage.getItem(STORAGE_RUNS_KEY);
        const rawRoutes = localStorage.getItem(STORAGE_ROUTES_KEY);

        cartoApiKey = (localStorage.getItem(STORAGE_CARTO_KEY) || DEFAULT_CARTO_API_KEY).trim();
        googleClientId = (localStorage.getItem(STORAGE_GOOGLE_CLIENT_ID) || DEFAULT_GOOGLE_CLIENT_ID).trim();

        const savedAutoSync = localStorage.getItem(STORAGE_AUTO_SYNC);
        autoSyncEnabled = savedAutoSync === null ? true : savedAutoSync === 'true';
        // ... keep the rest of loadStorageData() unchanged

        // Inside loadStorageData():
        const savedGoal = parseFloat(localStorage.getItem(STORAGE_WEEKLY_GOAL_KEY));
        appState.weeklyGoalKm = (!isNaN(savedGoal) && savedGoal > 0) ? savedGoal : DEFAULT_WEEKLY_GOAL_KM;

        function persistWeeklyGoalLocal() {
            localStorage.setItem(STORAGE_WEEKLY_GOAL_KEY, String(appState.weeklyGoalKm));
        }

        const savedStyle = localStorage.getItem(STORAGE_MAP_STYLE);
        appState.currentMapStyle = CARTO_STYLES[savedStyle] ? savedStyle : 'voyager';
        appState.pendingMapStyle = appState.currentMapStyle;

        appState.sampleRoutes = generateSampleRoutes();

        if (rawRuns === null) {
            appState.runs = generateSampleRuns();
            localStorage.setItem(STORAGE_RUNS_KEY, JSON.stringify(appState.runs));
        } else {
            appState.runs = JSON.parse(rawRuns) || [];
        }

        if (rawRoutes === null) {
            appState.savedRoutes = [];
            localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(appState.savedRoutes));
        } else {
            const parsedRoutes = JSON.parse(rawRoutes) || [];
            // Keep user-created saved routes separate from sample routes
            appState.savedRoutes = parsedRoutes.filter(r => !r.isSample);
        }
    } catch (e) {
        console.error('Error loading localStorage:', e);
        appState.runs = [];
        appState.savedRoutes = [];
        appState.sampleRoutes = generateSampleRoutes();
    }
}

function persistRunsLocal() {
    localStorage.setItem(STORAGE_RUNS_KEY, JSON.stringify(appState.runs));
}

function persistRoutesLocal() {
    localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(appState.savedRoutes));
}

function persistWeeklyGoalLocal() {
    localStorage.setItem(STORAGE_WEEKLY_GOAL_KEY, String(appState.weeklyGoalKm));
}