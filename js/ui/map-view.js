function getCartoTileUrl(styleKey = appState.currentMapStyle) {
    const styleCfg = CARTO_STYLES[styleKey] || CARTO_STYLES.voyager;
    const baseUrl = `https://{s}.basemaps.cartocdn.com/${styleCfg.path}/{z}/{x}/{y}{r}.png`;
    const cleanKey = (appState.cartoApiKey || '').trim();
    return cleanKey ? `${baseUrl}?key=${encodeURIComponent(cleanKey)}` : baseUrl;
}

function applyCartoTileLayer(targetMap, styleKey = appState.currentMapStyle, isMain = true) {
    if (!targetMap) return;
    const tileUrl = getCartoTileUrl(styleKey);

    if (isMain && appState.currentTileLayer) {
        targetMap.removeLayer(appState.currentTileLayer);
    }

    const layer = L.tileLayer(tileUrl, {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(targetMap);

    if (isMain) {
        appState.currentTileLayer = layer;
        applyHeaderThemeForMapStyle(styleKey);
    }
}

function applyHeaderThemeForMapStyle(styleKey) {
    const isDark = CARTO_STYLES[styleKey]?.isDark || false;
    const mapEl = document.getElementById('map');
    const brandPill = document.getElementById('brandPill');
    const brandTitle = document.getElementById('brandTitleText');
    const modeWrap = document.getElementById('modeToggleWrap');
    const gpsBtn = document.getElementById('gpsBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    if (isDark) {
        mapEl.classList.add('dark-map-bg');
        brandPill.className = 'bg-slate-900/90 backdrop-blur-md shadow-md border border-white/15 rounded-full px-3 py-2 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95';
        brandTitle.className = 'font-bold tracking-tight text-sm text-white';
        modeWrap.className = 'bg-slate-900/90 backdrop-blur-md shadow-md border border-white/15 rounded-full p-1 flex items-center text-xs font-semibold transition-colors';
        gpsBtn.className = 'w-10 h-10 bg-slate-900/90 backdrop-blur-md shadow-md border border-white/15 rounded-full flex items-center justify-center text-white active:scale-95 transition-all';
        settingsBtn.className = 'relative w-10 h-10 bg-slate-900/90 backdrop-blur-md shadow-md border border-white/15 rounded-full flex items-center justify-center text-white active:scale-95 transition-all';
        if (metaTheme) metaTheme.setAttribute('content', '#0F172A');
    } else {
        mapEl.classList.remove('dark-map-bg');
        brandPill.className = 'bg-white/95 backdrop-blur-md shadow-md border border-slate-200/80 rounded-full px-3 py-2 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95';
        brandTitle.className = 'font-bold tracking-tight text-sm text-slate-900';
        modeWrap.className = 'bg-white/95 backdrop-blur-md shadow-md border border-slate-200/80 rounded-full p-1 flex items-center text-xs font-semibold transition-colors';
        gpsBtn.className = 'w-10 h-10 bg-white/95 backdrop-blur-md shadow-md border border-slate-200/80 rounded-full flex items-center justify-center text-slate-800 active:scale-95 transition-all';
        settingsBtn.className = 'relative w-10 h-10 bg-white/95 backdrop-blur-md shadow-md border border-slate-200/80 rounded-full flex items-center justify-center text-slate-800 active:scale-95 transition-all';
        if (metaTheme) metaTheme.setAttribute('content', '#FFFFFF');
    }

    setRoutingMode(appState.routingMode, true);
}

function initMainMap() {
    appState.map = L.map('map', {
        center: DEFAULT_CENTER,
        zoom: 14,
        zoomControl: false,
        tap: true
    });

    applyCartoTileLayer(appState.map, appState.currentMapStyle, true);

    appState.map.on('click', async function (e) {
        await addWaypoint(e.latlng.lat, e.latlng.lng);
    });
}

function setRoutingMode(mode, silent = false) {
    appState.routingMode = mode;
    const snapBtn = document.getElementById('modeSnapBtn');
    const freeBtn = document.getElementById('modeFreeBtn');
    const isDark = CARTO_STYLES[appState.currentMapStyle]?.isDark || false;

    const activeCls = isDark
        ? 'px-2.5 py-1.5 rounded-full bg-brand text-white transition-all flex items-center gap-1 min-h-[32px]'
        : 'px-2.5 py-1.5 rounded-full bg-slate-900 text-white transition-all flex items-center gap-1 min-h-[32px]';
    const inactiveCls = isDark
        ? 'px-2.5 py-1.5 rounded-full text-slate-300 hover:text-white transition-all flex items-center gap-1 min-h-[32px]'
        : 'px-2.5 py-1.5 rounded-full text-slate-600 hover:text-slate-900 transition-all flex items-center gap-1 min-h-[32px]';

    if (mode === 'snap') {
        snapBtn.className = activeCls;
        freeBtn.className = inactiveCls;
        if (!silent) showToast('Snap to Paths enabled (OSRM Foot)', '🧭');
    } else {
        freeBtn.className = activeCls;
        snapBtn.className = inactiveCls;
        if (!silent) showToast('Freehand / Track straight-line mode', '✏️');
    }
}

function centerOnUserLocation() {
    if (!navigator.geolocation) {
        showToast('Geolocation not supported on this browser', '⚠️');
        return;
    }

    const gpsIcon = document.getElementById('gpsIcon');
    gpsIcon.classList.add('animate-spin', 'text-brand');

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            gpsIcon.classList.remove('animate-spin', 'text-brand');
            const { latitude, longitude } = pos.coords;
            appState.map.flyTo([latitude, longitude], 16, { duration: 1.0 });

            if (appState.userLocationMarker) {
                appState.userLocationMarker.setLatLng([latitude, longitude]);
            } else {
                const pulseIcon = L.divIcon({
                    className: '',
                    html: `<div class="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg ring-4 ring-blue-500/30"></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                });
                appState.userLocationMarker = L.marker([latitude, longitude], { icon: pulseIcon, interactive: false }).addTo(appState.map);
            }
            showToast('Centered on your location', '📍');
        },
        () => {
            gpsIcon.classList.remove('animate-spin', 'text-brand');
            showToast('Location permission denied or unavailable', '⚠️');
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

async function addWaypoint(lat, lng) {
    const index = appState.waypoints.length;
    const marker = createWaypointMarker(lat, lng, index);
    appState.waypoints.push({ lat, lng, marker });

    if (appState.waypoints.length > 1) {
        const prev = appState.waypoints[appState.waypoints.length - 2];
        const curr = appState.waypoints[appState.waypoints.length - 1];
        const segData = await computeSegment(prev, curr);
        const polyline = drawSegmentPolyline(segData.coords);
        appState.segments.push({
            coords: segData.coords,
            distanceKm: segData.distanceKm,
            polyline
        });
    }

    refreshWaypointIcons();
    updateRouteTotals();
}

function createWaypointMarker(lat, lng, index) {
    const marker = L.marker([lat, lng], {
        draggable: true,
        icon: getWaypointIcon(index, index + 1)
    }).addTo(appState.map);

    marker.on('dragend', async function (e) {
        const newPos = e.target.getLatLng();
        const wpIdx = appState.waypoints.findIndex(w => w.marker === marker);
        if (wpIdx !== -1) {
            appState.waypoints[wpIdx].lat = newPos.lat;
            appState.waypoints[wpIdx].lng = newPos.lng;
            await rebuildAffectedSegments(wpIdx);
        }
    });

    return marker;
}

function getWaypointIcon(idx, total) {
    if (idx === 0) {
        return L.divIcon({
            className: '',
            html: `<div class="wp-marker wp-start w-6 h-6">S</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });
    } else if (idx === total - 1) {
        return L.divIcon({
            className: '',
            html: `<div class="wp-marker wp-end w-6 h-6">F</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });
    } else {
        return L.divIcon({
            className: '',
            html: `<div class="wp-marker wp-mid w-4 h-4"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
    }
}

function refreshWaypointIcons() {
    const total = appState.waypoints.length;
    appState.waypoints.forEach((wp, idx) => {
        wp.marker.setIcon(getWaypointIcon(idx, total));
    });

    const hintPill = document.getElementById('mapHintPill');
    if (total === 0) {
        hintPill.textContent = 'Tap anywhere on the map to drop your starting point';
        hintPill.classList.remove('opacity-0', 'pointer-events-none');
    } else if (total === 1) {
        hintPill.textContent = 'Tap next point along your route (or drag S to adjust)';
        hintPill.classList.remove('opacity-0', 'pointer-events-none');
    } else {
        hintPill.classList.add('opacity-0', 'pointer-events-none');
    }
}

async function rebuildAffectedSegments(wpIdx) {
    if (wpIdx > 0) {
        const segIdx = wpIdx - 1;
        appState.map.removeLayer(appState.segments[segIdx].polyline);
        const segData = await computeSegment(appState.waypoints[wpIdx - 1], appState.waypoints[wpIdx]);
        appState.segments[segIdx] = {
            coords: segData.coords,
            distanceKm: segData.distanceKm,
            polyline: drawSegmentPolyline(segData.coords)
        };
    }
    if (wpIdx < appState.waypoints.length - 1) {
        const segIdx = wpIdx;
        appState.map.removeLayer(appState.segments[segIdx].polyline);
        const segData = await computeSegment(appState.waypoints[wpIdx], appState.waypoints[wpIdx + 1]);
        appState.segments[segIdx] = {
            coords: segData.coords,
            distanceKm: segData.distanceKm,
            polyline: drawSegmentPolyline(segData.coords)
        };
    }
    updateRouteTotals();
}

function drawSegmentPolyline(coords) {
    return L.polyline(coords, {
        color: '#FC4C02',
        weight: 5,
        opacity: 0.92,
        lineJoin: 'round',
        lineCap: 'round'
    }).addTo(appState.map);
}

function setRoutingSpinner(isLoading) {
    const spinner = document.getElementById('routingSpinner');
    if (isLoading) spinner.classList.remove('hidden');
    else spinner.classList.add('hidden');
}

function undoLastPoint() {
    if (appState.waypoints.length === 0) return;

    const lastWp = appState.waypoints.pop();
    appState.map.removeLayer(lastWp.marker);

    if (appState.segments.length > 0) {
        const lastSeg = appState.segments.pop();
        appState.map.removeLayer(lastSeg.polyline);
    }

    refreshWaypointIcons();
    updateRouteTotals();
}

async function loopBackToStart() {
    if (appState.waypoints.length < 2) return;
    const start = appState.waypoints[0];
    await addWaypoint(start.lat, start.lng);
    showToast('Closed loop back to start', '🔄');
}

function clearRoute(silent = false) {
    appState.waypoints.forEach(wp => appState.map.removeLayer(wp.marker));
    appState.segments.forEach(seg => appState.map.removeLayer(seg.polyline));
    appState.waypoints = [];
    appState.segments = [];
    refreshWaypointIcons();
    updateRouteTotals();
    if (!silent) showToast('Route cleared', '🗑️');
}

function updateRouteTotals() {
    appState.totalDistanceKm = appState.segments.reduce((sum, seg) => sum + seg.distanceKm, 0);
    document.getElementById('liveDistance').textContent = appState.totalDistanceKm.toFixed(2);

    document.getElementById('btnUndo').disabled = appState.waypoints.length === 0;
    document.getElementById('btnClear').disabled = appState.waypoints.length === 0;
    document.getElementById('btnLoop').disabled = appState.waypoints.length < 2;
    document.getElementById('btnSaveTemplate').disabled = appState.waypoints.length < 2;

    recalculateMetrics();
}

function recalculateMetrics() {
    const mins = Math.max(0, parseInt(document.getElementById('inputMins').value) || 0);
    const secs = Math.max(0, Math.min(59, parseInt(document.getElementById('inputSecs').value) || 0));
    const totalSeconds = (mins * 60) + secs;

    const estCalories = Math.round(appState.totalDistanceKm * 65);
    document.getElementById('liveCalories').innerHTML = `${estCalories} <span class="text-[10px] font-normal text-slate-400">kcal</span>`;
    document.getElementById('calcCalDisplay').innerHTML = `${estCalories} <span class="text-xs font-medium text-slate-300">kcal</span>`;

    if (appState.totalDistanceKm > 0.01 && totalSeconds > 0) {
        const paceSecPerKm = totalSeconds / appState.totalDistanceKm;
        const formattedPace = formatPace(paceSecPerKm);
        const speedKmh = (appState.totalDistanceKm / (totalSeconds / 3600)).toFixed(1);

        document.getElementById('livePace').innerHTML = `${formattedPace} <span class="text-[10px] font-normal text-slate-400">/km</span>`;
        document.getElementById('calcPaceDisplay').innerHTML = `${formattedPace} <span class="text-xs font-medium text-slate-300">/km</span>`;
        document.getElementById('calcSpeedDisplay').innerHTML = `${speedKmh} <span class="text-xs font-medium text-slate-300">km/h</span>`;
    } else {
        document.getElementById('livePace').innerHTML = `--:-- <span class="text-[10px] font-normal text-slate-400">/km</span>`;
        document.getElementById('calcPaceDisplay').innerHTML = `--:-- <span class="text-xs font-medium text-slate-300">/km</span>`;
        document.getElementById('calcSpeedDisplay').innerHTML = `0.0 <span class="text-xs font-medium text-slate-300">km/h</span>`;
    }
}

function toggleLogSheet(forceState = null) {
    const sheet = document.getElementById('logSheet');
    const chevron = document.getElementById('sheetChevron');
    appState.isSheetExpanded = forceState !== null ? forceState : !appState.isSheetExpanded;

    if (appState.isSheetExpanded) {
        sheet.classList.remove('collapsed');
        sheet.classList.add('expanded');
        chevron.style.transform = 'rotate(180deg)';
    } else {
        sheet.classList.remove('expanded');
        sheet.classList.add('collapsed');
        chevron.style.transform = 'rotate(0deg)';
    }
}

function setPresetDuration(minutes) {
    document.getElementById('inputMins').value = minutes;
    document.getElementById('inputSecs').value = 0;
    recalculateMetrics();
}

function selectEffort(effort) {
    appState.selectedEffort = effort;
    document.querySelectorAll('.effort-btn').forEach(btn => {
        const isSelected = btn.dataset.effort === effort;
        if (!isSelected) {
            btn.className = 'effort-btn py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]';
        } else if (effort === 'Easy') {
            btn.className = 'effort-btn py-2.5 px-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]';
        } else if (effort === 'Tempo') {
            btn.className = 'effort-btn py-2.5 px-3 rounded-xl border-2 border-amber-500 bg-amber-50 text-amber-700 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]';
        } else {
            btn.className = 'effort-btn py-2.5 px-3 rounded-xl border-2 border-rose-500 bg-rose-50 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]';
        }
    });
}

function saveRun() {
    if (appState.totalDistanceKm < 0.05) {
        showToast('Tap the map to draw your running path first!', '🗺️');
        toggleLogSheet(false);
        return;
    }

    const mins = Math.max(0, parseInt(document.getElementById('inputMins').value) || 0);
    const secs = Math.max(0, Math.min(59, parseInt(document.getElementById('inputSecs').value) || 0));
    const durationSec = (mins * 60) + secs;

    if (durationSec <= 0) {
        showToast('Please enter a valid run duration', '⏱️');
        return;
    }

    const rawTitle = document.getElementById('inputTitle').value.trim();
    const dateVal = document.getElementById('inputDate').value || new Date().toISOString().split('T')[0];
    const notesVal = document.getElementById('inputNotes').value.trim();

    const allPathCoords = [];
    appState.segments.forEach(seg => {
        seg.coords.forEach(c => allPathCoords.push(c));
    });

    const newRun = {
        id: 'run-' + Date.now(),
        isSample: false,
        title: rawTitle || `${appState.totalDistanceKm.toFixed(2)} km Run`,
        date: dateVal,
        distanceKm: Number(appState.totalDistanceKm.toFixed(2)),
        durationSec,
        paceSecPerKm: Math.round(durationSec / appState.totalDistanceKm),
        effort: appState.selectedEffort,
        notes: notesVal,
        waypoints: appState.waypoints.map(w => [w.lat, w.lng]),
        pathCoords: allPathCoords
    };

    appState.runs.unshift(newRun);
    persistRunsLocal();

    document.getElementById('inputTitle').value = '';
    document.getElementById('inputNotes').value = '';
    clearRoute(true);
    toggleLogSheet(false);

    renderHistoryView();
    showToast(
        appState.googleAccessToken && appState.autoSyncEnabled
            ? 'Run logged • Auto-updating Drive...'
            : 'Run logged! Great job 🏃‍♂️',
        '✅'
    );
    switchTab('history');

    scheduleAutoDriveUpdate('New run logged');
}
