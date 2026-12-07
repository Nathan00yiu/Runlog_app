const STORAGE_RUNS_KEY = 'runlog_runs_v1';
const STORAGE_ROUTES_KEY = 'runlog_saved_routes_v1';
const STORAGE_CARTO_KEY = 'runlog_carto_api_key_v1';
const STORAGE_MAP_STYLE = 'runlog_carto_style_v1';
const STORAGE_GOOGLE_CLIENT_ID = 'runlog_google_client_id_v1';
const STORAGE_AUTO_SYNC = 'runlog_auto_sync_v1';
const STORAGE_LAST_SYNC = 'runlog_last_sync_v1';
const STORAGE_WEEKLY_GOAL_KEY = 'runlog_weekly_goal_km_v1';
const DEFAULT_WEEKLY_GOAL_KM = 21.1;
const DEFAULT_CARTO_API_KEY = 'cb1_5m5l_1_9345bd1aa6995b3498d1ec91';
const DEFAULT_GOOGLE_CLIENT_ID = '253711607040-gncrvffpcdl0qqlc2gj3e557oaof1g55.apps.googleusercontent.com';

// Inside appState:
// weeklyGoalKm: DEFAULT_WEEKLY_GOAL_KM,

const DRIVE_SCOPES = [
    'https://www.googleapis.com/auth/drive.appdata',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
].join(' ');
const DRIVE_BACKUP_FILENAME = 'runlog_backup.json';

const DEFAULT_CENTER = [22.3193, 114.1694]; // Kowloon / Victoria Harbour Area, Hong Kong
const WEEKLY_GOAL_KM = 21.1;

const CARTO_STYLES = {
    voyager: { name: 'Voyager', path: 'rastertiles/voyager', isDark: false },
    positron: { name: 'Positron', path: 'light_all', isDark: false },
    dark_matter: { name: 'Dark Matter', path: 'dark_all', isDark: true }
};

// Shared Application State
const appState = {
    map: null,
    currentTileLayer: null,
    detailMiniMap: null,
    userLocationMarker: null,
    routingMode: 'snap', // 'snap' | 'freehand'
    waypoints: [],
    segments: [],
    totalDistanceKm: 0,
    selectedEffort: 'Easy',
    isSheetExpanded: false,
    effortFilter: 'All',
    routeCategoryFilter: 'all',
    routeSortOrder: 'default',

    cartoApiKey: '',
    currentMapStyle: 'voyager',
    pendingMapStyle: 'voyager',

    googleClientId: '',
    googleAccessToken: null,
    googleUserProfile: null,
    autoSyncEnabled: true,
    isSyncingDrive: false,
    autoSyncTimer: null,
    tokenClient: null,
    pendingSyncAction: 'merge',

    runs: [],
    savedRoutes: []
};
