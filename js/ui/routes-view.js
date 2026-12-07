function openSaveTemplateModal() {
    if (appState.waypoints.length < 2) return;
    document.getElementById('templateDistPreview').textContent = `${appState.totalDistanceKm.toFixed(2)} km`;
    document.getElementById('templateNameInput').value = document.getElementById('inputTitle').value.trim();
    document.getElementById('saveTemplateModal').classList.remove('hidden');
}

function closeSaveTemplateModal() {
    document.getElementById('saveTemplateModal').classList.add('hidden');
}

function confirmSaveTemplate() {
    const name = document.getElementById('templateNameInput').value.trim() || `Saved Route (${appState.totalDistanceKm.toFixed(2)} km)`;
    const template = {
        id: 'route-' + Date.now(),
        name,
        distanceKm: Number(appState.totalDistanceKm.toFixed(2)),
        mode: appState.routingMode,
        waypoints: appState.waypoints.map(w => [w.lat, w.lng])
    };

    appState.savedRoutes.unshift(template);
    persistRoutesLocal();
    closeSaveTemplateModal();
    renderSavedRoutesView();
    showToast('Route saved to templates!', '⭐');
    scheduleAutoDriveUpdate('Route saved');
}

function renderSavedRoutesView() {
    const container = document.getElementById('savedRoutesList');
    if (appState.savedRoutes.length === 0) {
        container.innerHTML = `
            <div class="bg-white rounded-2xl p-8 text-center border border-slate-200/70 space-y-2">
                <div class="text-3xl">🗺️</div>
                <h3 class="font-bold text-slate-900">No saved routes yet</h3>
                <p class="text-xs text-slate-500">Draw a path on the map and tap "Save Route" to keep your favorites here.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = appState.savedRoutes.map(rt => `
        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-3">
            <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-md bg-brand-light text-brand text-xs font-extrabold tabular-nums">${rt.distanceKm.toFixed(2)} km</span>
                    <span class="text-[11px] font-semibold text-slate-400">${rt.waypoints.length} points</span>
                </div>
                <h3 class="text-base font-extrabold text-slate-900 truncate mt-1">${escapeHtml(rt.name)}</h3>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <button onclick="deleteSavedRoute('${rt.id}')" title="Delete Route" class="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 hover:text-rose-600 flex items-center justify-center active:scale-95">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
                <button onclick="loadSavedRoute('${rt.id}')" class="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs active:scale-95 min-h-[42px]">
                    Load Map
                </button>
            </div>
        </div>
    `).join('');
}

function deleteSavedRoute(routeId) {
    appState.savedRoutes = appState.savedRoutes.filter(r => r.id !== routeId);
    persistRoutesLocal();
    renderSavedRoutesView();
    showToast('Template deleted', '🗑️');
    scheduleAutoDriveUpdate('Route deleted');
}

function loadSavedRoute(routeId) {
    const rt = appState.savedRoutes.find(r => r.id === routeId);
    if (!rt) return;
    if (rt.mode) setRoutingMode(rt.mode);
    loadWaypointsOntoMap(rt.waypoints, rt.name);
}

async function loadWaypointsOntoMap(wpCoords, title = '') {
    if (!wpCoords || wpCoords.length === 0) return;

    switchTab('map');
    clearRoute(true);
    if (title) document.getElementById('inputTitle').value = title;

    for (let i = 0; i < wpCoords.length; i++) {
        await addWaypoint(wpCoords[i][0], wpCoords[i][1]);
    }

    if (appState.segments.length > 0) {
        const group = L.featureGroup(appState.segments.map(s => s.polyline));
        appState.map.fitBounds(group.getBounds(), { padding: [70, 70] });
    } else if (appState.waypoints.length === 1) {
        appState.map.setView([appState.waypoints[0].lat, appState.waypoints[0].lng], 16);
    }

    toggleLogSheet(true);
    showToast('Route loaded! Enter your time to log', '📍');
}
