function initDefaultDate() {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localDate = new Date(today.getTime() - (offset * 60 * 1000));
    document.getElementById('inputDate').value = localDate.toISOString().split('T')[0];
}

function switchTab(tabName) {
    const views = ['map', 'history', 'routes'];
    views.forEach(v => {
        const viewEl = document.getElementById(`view-${v}`);
        const tabEl = document.getElementById(`tab-${v}`);
        if (v === tabName) {
            viewEl.classList.remove('hidden');
            tabEl.classList.remove('text-slate-400', 'hover:text-slate-700');
            tabEl.classList.add('text-brand');
        } else {
            viewEl.classList.add('hidden');
            tabEl.classList.remove('text-brand');
            tabEl.classList.add('text-slate-400', 'hover:text-slate-700');
        }
    });

    if (tabName === 'map' && appState.map) {
        setTimeout(() => appState.map.invalidateSize(), 100);
    } else if (tabName === 'history') {
        renderHistoryView();
    } else if (tabName === 'routes') {
        renderSavedRoutesView();
    }
}

window.onload = async function () {
    initDefaultDate();
    loadStorageData();
    initMainMap();
    applyHeaderThemeForMapStyle(appState.currentMapStyle);
    updateApiKeyStatusIndicators();
    updateGoogleSyncUI();
    recalculateMetrics();
    renderHistoryView();
    renderSavedRoutesView();

    const originEl = document.getElementById('currentOriginLabel');
    if (originEl) originEl.textContent = window.location.origin;

    // Auto-restore session and pull newest Drive records on page load
    const savedToken = localStorage.getItem('runlog_google_token_v1');
    const savedExp = Number(localStorage.getItem('runlog_google_token_exp_v1') || 0);
    if (savedToken && Date.now() < savedExp - 60000) {
        appState.googleAccessToken = savedToken;
        await fetchGoogleUserProfile();
        updateGoogleSyncUI();
        await pullBackupFromGoogleDrive(true);
    }
};
