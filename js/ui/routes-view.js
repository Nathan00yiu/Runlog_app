function setRouteCategoryFilter(category) {
    appState.routeCategoryFilter = category;
    document.querySelectorAll('.route-cat-btn').forEach(btn => {
        const active = btn.dataset.cat === category;
        btn.className = active
            ? 'route-cat-btn px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold shrink-0'
            : 'route-cat-btn px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 text-xs font-bold shrink-0';
    });
    renderSavedRoutesView();
}

function setRouteSortOrder(sortOrder) {
    appState.routeSortOrder = sortOrder;
    renderSavedRoutesView();
}

function sortRoutesList(routes) {
    const copy = [...routes];
    const order = appState.routeSortOrder || 'default';
    if (order === 'dist_asc') {
        copy.sort((a, b) => a.distanceKm - b.distanceKm);
    } else if (order === 'dist_desc') {
        copy.sort((a, b) => b.distanceKm - a.distanceKm);
    } else if (order === 'name_asc') {
        copy.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return copy;
}

function renderSavedRoutesView() {
    const savedSectionEl = document.getElementById('savedRoutesSection');
    const sampleSectionEl = document.getElementById('sampleRoutesSection');
    const savedListEl = document.getElementById('savedRoutesList');
    const sampleListEl = document.getElementById('sampleRoutesList');
    const savedBadgeEl = document.getElementById('savedRoutesCountBadge');
    const sampleBadgeEl = document.getElementById('sampleRoutesCountBadge');

    const userRoutes = appState.savedRoutes || [];
    const sampleRoutes = appState.sampleRoutes && appState.sampleRoutes.length > 0
        ? appState.sampleRoutes
        : generateSampleRoutes();

    if (savedBadgeEl) savedBadgeEl.textContent = String(userRoutes.length);
    if (sampleBadgeEl) sampleBadgeEl.textContent = String(sampleRoutes.length);

    const allFilterCount = document.getElementById('allRoutesFilterCount');
    const savedFilterCount = document.getElementById('savedRoutesFilterCount');
    const sampleFilterCount = document.getElementById('sampleRoutesFilterCount');
    if (allFilterCount) allFilterCount.textContent = String(userRoutes.length + sampleRoutes.length);
    if (savedFilterCount) savedFilterCount.textContent = String(userRoutes.length);
    if (sampleFilterCount) sampleFilterCount.textContent = String(sampleRoutes.length);

    const filter = appState.routeCategoryFilter || 'all';
    if (savedSectionEl) {
        savedSectionEl.classList.toggle('hidden', filter === 'sample');
    }
    if (sampleSectionEl) {
        sampleSectionEl.classList.toggle('hidden', filter === 'saved');
    }

    const sortedUserRoutes = sortRoutesList(userRoutes);
    const sortedSampleRoutes = sortRoutesList(sampleRoutes);

    if (sortedUserRoutes.length === 0) {
        savedListEl.innerHTML = `
            <div class="bg-white rounded-2xl p-6 text-center border border-slate-200/70 space-y-1.5">
                <div class="text-2xl">⭐</div>
                <h3 class="text-sm font-bold text-slate-900">No saved routes yet</h3>
                <p class="text-xs text-slate-500">Draw a route on the Map tab and tap <strong>Save Route</strong>, or tap <strong>+ Save Copy</strong> on any sample route.</p>
            </div>
        `;
    } else {
        savedListEl.innerHTML = sortedUserRoutes.map(rt => renderRouteCardHtml(rt, false)).join('');
    }

    sampleListEl.innerHTML = sortedSampleRoutes.map(rt => renderRouteCardHtml(rt, true)).join('');
}

function renderRouteCardHtml(rt, isSample) {
    const modeLabel = rt.mode === 'snap' ? '🧭 Snap' : '✏️ Freehand';
    const categoryTag = isSample
        ? `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">SAMPLE</span>`
        : `<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-bold">SAVED</span>`;

    const actionButtonsHtml = isSample
        ? `
            <button type="button" onclick="cloneSampleToSavedRoutes('${rt.id}')" class="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold active:scale-95 min-h-[40px]">
                + Save Copy
            </button>
            <button type="button" onclick="loadSavedRouteById('${rt.id}', true)" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold active:scale-95 min-h-[40px]">
                Load onto Map
            </button>
        `
        : `
            <button type="button" onclick="deleteSavedRoute('${rt.id}')" class="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold active:scale-95 min-h-[40px]">
                Delete
            </button>
            <button type="button" onclick="loadSavedRouteById('${rt.id}', false)" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold active:scale-95 min-h-[40px]">
                Load onto Map
            </button>
        `;

    return `
        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div class="flex items-start justify-between gap-2">
                <div class="space-y-1">
                    <div class="flex items-center gap-1.5">
                        ${categoryTag}
                        <span class="text-[11px] font-semibold text-slate-400">${modeLabel}</span>
                    </div>
                    <h3 class="text-base font-extrabold text-slate-900">${escapeHtml(rt.name)}</h3>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-brand-light text-brand text-xs font-extrabold tabular-nums shrink-0">${rt.distanceKm.toFixed(2)} km</span>
            </div>
            <div class="flex items-center gap-2 pt-1">
                ${actionButtonsHtml}
            </div>
        </div>
    `;
}

function loadSavedRouteById(routeId, isSample = false) {
    const sourceList = isSample ? appState.sampleRoutes : appState.savedRoutes;
    const rt = sourceList.find(r => r.id === routeId);
    if (!rt) return;
    if (rt.mode) setRoutingMode(rt.mode, true);
    loadWaypointsOntoMap(rt.waypoints, rt.name);
}

function cloneSampleToSavedRoutes(sampleId) {
    const sample = appState.sampleRoutes.find(r => r.id === sampleId);
    if (!sample) return;
    const copiedRoute = {
        id: 'route-' + Date.now(),
        isSample: false,
        name: `${sample.name} (Saved)`,
        distanceKm: sample.distanceKm,
        mode: sample.mode || 'freehand',
        waypoints: sample.waypoints.map(pt => [pt[0], pt[1]])
    };
    appState.savedRoutes.unshift(copiedRoute);
    persistRoutesLocal();
    renderSavedRoutesView();
    showToast('Added to Saved Routes', '⭐');
    scheduleAutoDriveUpdate('Saved route added');
}

function deleteSavedRoute(routeId) {
    appState.savedRoutes = appState.savedRoutes.filter(r => r.id !== routeId);
    persistRoutesLocal();
    renderSavedRoutesView();
    showToast('Saved route removed', '🗑️');
    scheduleAutoDriveUpdate('Saved route deleted');
}

function openSaveTemplateModal() {
    if (appState.waypoints.length < 2) return;
    document.getElementById('templateDistPreview').textContent = `${appState.totalDistanceKm.toFixed(2)} km`;
    document.getElementById('templateNameInput').value = document.getElementById('inputTitle').value.trim();
    document.getElementById('saveTemplateModal').classList.remove('hidden');
    setTimeout(() => document.getElementById('templateNameInput').focus(), 100);
}

function closeSaveTemplateModal() {
    document.getElementById('saveTemplateModal').classList.add('hidden');
}

function confirmSaveTemplate() {
    const nameInput = document.getElementById('templateNameInput').value.trim();
    const routeName = nameInput || `${appState.totalDistanceKm.toFixed(2)} km Route`;

    const newRoute = {
        id: 'route-' + Date.now(),
        isSample: false,
        name: routeName,
        distanceKm: Number(appState.totalDistanceKm.toFixed(2)),
        mode: appState.routingMode,
        waypoints: appState.waypoints.map(w => [w.lat, w.lng])
    };

    appState.savedRoutes.unshift(newRoute);
    persistRoutesLocal();
    closeSaveTemplateModal();
    renderSavedRoutesView();
    showToast('Saved to Saved Routes!', '⭐');
    scheduleAutoDriveUpdate('Saved route created');
}

async function loadWaypointsOntoMap(waypointsArr, titleText = '') {
    if (!waypointsArr || waypointsArr.length === 0) return;

    switchTab('map');
    clearRoute(true);

    if (titleText) {
        document.getElementById('inputTitle').value = titleText;
    }

    for (let i = 0; i < waypointsArr.length; i++) {
        await addWaypoint(waypointsArr[i][0], waypointsArr[i][1]);
    }

    const bounds = L.latLngBounds(waypointsArr);
    if (bounds.isValid()) {
        appState.map.fitBounds(bounds, { padding: [50, 50] });
    }

    showToast(`Loaded "${titleText || 'route'}" onto map`, '🗺️');
}