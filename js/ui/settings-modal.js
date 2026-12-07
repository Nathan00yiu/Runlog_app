function openMapSettingsModal() {
    appState.pendingMapStyle = appState.currentMapStyle;
    const cartoEl = document.getElementById('cartoApiKeyInput');
    cartoEl.value = appState.cartoApiKey;
    cartoEl.type = 'password';
    document.getElementById('toggleKeyVisBtn').textContent = 'Show';

    const googleEl = document.getElementById('googleClientIdInput');
    googleEl.value = appState.googleClientId;
    googleEl.type = 'password';
    document.getElementById('toggleGoogleIdVisBtn').textContent = 'Show';

    highlightSelectedStyleCard(appState.pendingMapStyle);
    updateApiKeyStatusIndicators();
    updateGoogleSyncUI();
    document.getElementById('mapSettingsModal').classList.remove('hidden');
}

function closeMapSettingsModal() {
    document.getElementById('mapSettingsModal').classList.add('hidden');
}

function selectBasemapStyle(styleKey) {
    if (!CARTO_STYLES[styleKey]) return;
    appState.pendingMapStyle = styleKey;
    highlightSelectedStyleCard(styleKey);
}

function highlightSelectedStyleCard(styleKey) {
    document.querySelectorAll('.style-card').forEach(card => {
        const isSelected = card.dataset.style === styleKey;
        if (isSelected) {
            card.className = 'style-card p-2.5 rounded-2xl border-2 border-brand bg-brand-light/40 text-left transition-all flex flex-col gap-1.5';
        } else {
            card.className = 'style-card p-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-left transition-all flex flex-col gap-1.5';
        }
    });
}

function toggleApiKeyVisibility() {
    const inputEl = document.getElementById('cartoApiKeyInput');
    const btn = document.getElementById('toggleKeyVisBtn');
    if (inputEl.type === 'password') {
        inputEl.type = 'text';
        btn.textContent = 'Hide';
    } else {
        inputEl.type = 'password';
        btn.textContent = 'Show';
    }
}

function toggleGoogleClientIdVisibility() {
    const inputEl = document.getElementById('googleClientIdInput');
    const btn = document.getElementById('toggleGoogleIdVisBtn');
    if (inputEl.type === 'password') {
        inputEl.type = 'text';
        btn.textContent = 'Hide';
    } else {
        inputEl.type = 'password';
        btn.textContent = 'Show';
    }
}

function saveMapSettings() {
    appState.cartoApiKey = document.getElementById('cartoApiKeyInput').value.trim();
    appState.googleClientId = document.getElementById('googleClientIdInput').value.trim();
    appState.autoSyncEnabled = document.getElementById('autoSyncCheckbox').checked;
    appState.currentMapStyle = appState.pendingMapStyle;

    try {
        if (appState.cartoApiKey) localStorage.setItem(STORAGE_CARTO_KEY, appState.cartoApiKey);
        else localStorage.removeItem(STORAGE_CARTO_KEY);

        if (appState.googleClientId) localStorage.setItem(STORAGE_GOOGLE_CLIENT_ID, appState.googleClientId);
        else localStorage.removeItem(STORAGE_GOOGLE_CLIENT_ID);

        localStorage.setItem(STORAGE_AUTO_SYNC, String(appState.autoSyncEnabled));
        localStorage.setItem(STORAGE_MAP_STYLE, appState.currentMapStyle);
    } catch (e) {
        console.error('Error saving settings:', e);
    }

    applyCartoTileLayer(appState.map, appState.currentMapStyle, true);
    updateApiKeyStatusIndicators();
    updateGoogleSyncUI();
    closeMapSettingsModal();

    const styleLabel = CARTO_STYLES[appState.currentMapStyle]?.name || 'Voyager';
    showToast(`Settings saved (${styleLabel})`, '✅');
}

function clearCartoApiKey() {
    logoutGoogleAccount();
    appState.cartoApiKey = '';
    appState.googleClientId = '';
    document.getElementById('cartoApiKeyInput').value = '';
    document.getElementById('googleClientIdInput').value = '';
    try {
        localStorage.removeItem(STORAGE_CARTO_KEY);
        localStorage.removeItem(STORAGE_GOOGLE_CLIENT_ID);
        localStorage.removeItem(STORAGE_LAST_SYNC);
    } catch (e) {
        console.error('Error clearing keys:', e);
    }
    applyCartoTileLayer(appState.map, appState.currentMapStyle, true);
    updateApiKeyStatusIndicators();
    updateGoogleSyncUI();
    showToast('API & OAuth keys cleared', '🗑️');
}

function updateApiKeyStatusIndicators() {
    const hasCartoKey = Boolean((appState.cartoApiKey || '').trim());
    const hasGoogleKey = Boolean((appState.googleClientId || '').trim());
    const headerDot = document.getElementById('apiKeyStatusDot');
    const modalBadge = document.getElementById('keyStoredBadge');

    if (hasCartoKey || hasGoogleKey) headerDot.classList.remove('hidden');
    else headerDot.classList.add('hidden');

    if (hasCartoKey) modalBadge.classList.remove('hidden');
    else modalBadge.classList.add('hidden');
}
