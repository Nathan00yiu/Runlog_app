function setEffortFilter(filterName) {
    appState.effortFilter = filterName;
    document.querySelectorAll('.effort-filter-btn').forEach(btn => {
        const active = btn.dataset.filter === filterName;
        btn.className = active
            ? 'effort-filter-btn px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold shrink-0'
            : 'effort-filter-btn px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 text-xs font-bold shrink-0';
    });
    renderHistoryView();
}

function editWeeklyGoal() {
    const input = prompt('Enter weekly distance goal in km (e.g., 21.1):', String(appState.weeklyGoalKm));
    if (input === null) return;
    const parsed = parseFloat(input);
    if (isNaN(parsed) || parsed <= 0 || parsed > 500) {
        showToast('Enter a valid distance between 0.1 and 500 km', '⚠️');
        return;
    }
    appState.weeklyGoalKm = Number(parsed.toFixed(1));
    persistWeeklyGoalLocal();
    renderHistoryView();
    showToast(`Weekly goal updated to ${appState.weeklyGoalKm} km`, '🎯');
}

function getLocalDateKey(daysOffset = 0) {
    const d = new Date();
    d.setDate(d.getDate() - daysOffset);
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
}

function renderPastActivityHistory(sortedRuns) {
    const countBadge = document.getElementById('pastHistoryCountBadge');
    const monthlyEl = document.getElementById('pastMonthlySummary');
    const listEl = document.getElementById('pastRunsHistoryList');
    if (!countBadge || !monthlyEl || !listEl) return;

    const sevenDaysAgoIso = getLocalDateKey(6);
    const pastRuns = sortedRuns.filter(r => r.date < sevenDaysAgoIso);

    countBadge.textContent = `${pastRuns.length} past ${pastRuns.length === 1 ? 'run' : 'runs'}`;

    if (pastRuns.length === 0) {
        monthlyEl.innerHTML = '';
        listEl.innerHTML = `<p class="text-xs text-slate-500 py-1">No past runs older than 7 days yet. Runs you log will build your past history over time.</p>`;
        return;
    }

    const monthMap = new Map();
    pastRuns.forEach(run => {
        const monthKey = (run.date || '').slice(0, 7) || 'Unknown';
        const existing = monthMap.get(monthKey) || { key: monthKey, dist: 0, count: 0 };
        existing.dist += Number(run.distanceKm || 0);
        existing.count += 1;
        monthMap.set(monthKey, existing);
    });

    const monthsArr = Array.from(monthMap.values()).sort((a, b) => b.key.localeCompare(a.key));
    monthlyEl.innerHTML = monthsArr.map(m => {
        let label = m.key;
        if (/^\d{4}-\d{2}$/.test(m.key)) {
            const [y, mo] = m.key.split('-').map(Number);
            label = new Date(y, mo - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        }
        return `
            <div class="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 shrink-0">
                <div class="text-[10px] font-bold uppercase text-slate-400">${label}</div>
                <div class="text-xs font-extrabold text-slate-900 tabular-nums mt-0.5">${m.dist.toFixed(1)} km <span class="font-semibold text-slate-500">(${m.count})</span></div>
            </div>
        `;
    }).join('');

    listEl.innerHTML = pastRuns.slice(0, 5).map(run => `
        <div onclick="openRunDetailModal('${run.id}')" class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 cursor-pointer transition-colors">
            <div class="min-w-0">
                <div class="text-[11px] font-semibold text-slate-400">${formatPrettyDate(run.date)}</div>
                <div class="text-xs font-extrabold text-slate-900 truncate">${escapeHtml(run.title)}</div>
            </div>
            <div class="text-right shrink-0">
                <div class="text-xs font-extrabold text-slate-900 tabular-nums">${run.distanceKm.toFixed(2)} km</div>
                <div class="text-[10px] font-bold text-brand tabular-nums">${formatPace(run.paceSecPerKm)} /km</div>
            </div>
        </div>
    `).join('');
}

function renderHistoryView() {
    const sortedRuns = [...appState.runs].sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalDist = sortedRuns.reduce((sum, r) => sum + r.distanceKm, 0);
    const totalSec = sortedRuns.reduce((sum, r) => sum + r.durationSec, 0);
    const avgPaceSec = totalDist > 0 ? totalSec / totalDist : 0;

    document.getElementById('statTotalDist').textContent = totalDist.toFixed(1);
    document.getElementById('statTotalRuns').textContent = sortedRuns.length;
    document.getElementById('statAvgPace').textContent = formatPace(avgPaceSec);

    const goalBadge = document.getElementById('weeklyGoalBadge');
    if (goalBadge) goalBadge.textContent = `Goal: ${appState.weeklyGoalKm} km`;

    const hasSamples = sortedRuns.some(r => r.isSample);
    const sampleBadge = document.getElementById('sampleBadge');
    if (hasSamples) sampleBadge.classList.remove('hidden');
    else sampleBadge.classList.add('hidden');

    renderWeeklyChart(sortedRuns);
    renderPastActivityHistory(sortedRuns);

    const searchQuery = (document.getElementById('runSearchInput')?.value || '').trim().toLowerCase();
    const filteredRuns = sortedRuns.filter(run => {
        const matchesEffort = appState.effortFilter === 'All' || (run.effort || 'Easy') === appState.effortFilter;
        if (!matchesEffort) return false;
        if (!searchQuery) return true;
        const haystack = `${run.title || ''} ${run.notes || ''}`.toLowerCase();
        return haystack.includes(searchQuery);
    });

    const listEl = document.getElementById('runsList');
    if (filteredRuns.length === 0) {
        listEl.innerHTML = `
            <div class="bg-white rounded-2xl p-8 text-center border border-slate-200/70 space-y-2">
                <div class="text-3xl">👟</div>
                <h3 class="font-bold text-slate-900">No matching runs</h3>
                <p class="text-xs text-slate-500">Try clearing your search or effort filter, or log a new run on Map.</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = filteredRuns.map(run => {
        const effortBadge = getEffortBadgeHtml(run.effort);
        const sampleTag = run.isSample ? `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-bold">SAMPLE</span>` : '';
        return `
            <div onclick="openRunDetailModal('${run.id}')" class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm active:scale-[0.99] transition-transform cursor-pointer space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-xs font-semibold text-slate-400">${formatPrettyDate(run.date)}</span>
                            ${sampleTag}
                        </div>
                        <h3 class="text-base font-extrabold text-slate-900 mt-0.5">${escapeHtml(run.title)}</h3>
                    </div>
                    ${effortBadge}
                </div>
                <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <div>
                        <div class="text-[10px] font-bold uppercase text-slate-400">Distance</div>
                        <div class="text-sm font-extrabold text-slate-900 tabular-nums">${run.distanceKm.toFixed(2)} km</div>
                    </div>
                    <div>
                        <div class="text-[10px] font-bold uppercase text-slate-400">Time</div>
                        <div class="text-sm font-extrabold text-slate-900 tabular-nums">${formatDuration(run.durationSec)}</div>
                    </div>
                    <div>
                        <div class="text-[10px] font-bold uppercase text-slate-400">Pace</div>
                        <div class="text-sm font-extrabold text-brand tabular-nums">${formatPace(run.paceSecPerKm)} /km</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderWeeklyChart(sortedRuns) {
    const chartEl = document.getElementById('weeklyChart');
    const days = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const offset = d.getTimezoneOffset();
        const localIso = new Date(d.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
        const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);

        const distForDay = sortedRuns
            .filter(r => r.date === localIso)
            .reduce((sum, r) => sum + r.distanceKm, 0);

        days.push({ label: dayLabel, dist: distForDay, isToday: i === 0 });
    }

    const weekTotal = days.reduce((sum, d) => sum + d.dist, 0);
    const maxDay = Math.max(...days.map(d => d.dist), 5);

    document.getElementById('weeklySubtotalText').textContent = `${weekTotal.toFixed(2)} km logged in last 7 days`;
    const goalTarget = appState.weeklyGoalKm > 0 ? appState.weeklyGoalKm : DEFAULT_WEEKLY_GOAL_KM;
    const pct = Math.min(100, Math.round((weekTotal / goalTarget) * 100));
    document.getElementById('goalPercentText').textContent = `${pct}%`;
    document.getElementById('goalProgressBar').style.width = `${pct}%`;

    chartEl.innerHTML = days.map(d => {
        const heightPct = d.dist > 0 ? Math.max(14, Math.round((d.dist / maxDay) * 100)) : 6;
        const barColor = d.dist > 0 ? 'bg-brand' : 'bg-slate-100';
        const labelWeight = d.isToday ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-400';
        const distLabel = d.dist > 0 ? d.dist.toFixed(1) : '';
        return `
            <div class="flex flex-col items-center h-full justify-end gap-1">
                <span class="text-[9px] font-bold text-slate-500 tabular-nums h-3">${distLabel}</span>
                <div class="w-full max-w-[28px] rounded-t-lg ${barColor} transition-all duration-500" style="height: ${heightPct}%"></div>
                <span class="text-[10px] ${labelWeight}">${d.label}</span>
            </div>
        `;
    }).join('');
}

function getEffortBadgeHtml(effort) {
    if (effort === 'Hard') {
        return `<span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold">🔥 Hard</span>`;
    } else if (effort === 'Tempo') {
        return `<span class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">⚡ Tempo</span>`;
    }
    return `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">🌿 Easy</span>`;
}

function formatPrettyDate(dateStr) {
    try {
        const [y, m, d] = dateStr.split('-').map(Number);
        const dateObj = new Date(y, m - 1, d);
        return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return dateStr;
    }
}

function openRunDetailModal(runId) {
    const run = appState.runs.find(r => r.id === runId);
    if (!run) return;

    document.getElementById('modalRunDate').textContent = formatPrettyDate(run.date);
    document.getElementById('modalRunTitle').textContent = run.title;
    document.getElementById('modalRunDist').textContent = `${run.distanceKm.toFixed(2)} km`;
    document.getElementById('modalRunDur').textContent = formatDuration(run.durationSec);
    document.getElementById('modalRunPace').textContent = `${formatPace(run.paceSecPerKm)} /km`;
    document.getElementById('modalRunEffort').textContent = `Effort: ${run.effort || 'Easy'}`;
    document.getElementById('modalRunCal').textContent = `Est. Burn: ${Math.round(run.distanceKm * 65)} kcal`;

    const notesWrap = document.getElementById('modalRunNotesWrap');
    if (run.notes) {
        notesWrap.classList.remove('hidden');
        document.getElementById('modalRunNotes').textContent = run.notes;
    } else {
        notesWrap.classList.add('hidden');
    }

    document.getElementById('modalDeleteBtn').onclick = () => deleteRun(run.id);
    document.getElementById('modalLoadRouteBtn').onclick = () => {
        closeRunDetailModal();
        loadWaypointsOntoMap(run.waypoints, run.title);
    };

    document.getElementById('runDetailModal').classList.remove('hidden');

    setTimeout(() => {
        if (appState.detailMiniMap) {
            appState.detailMiniMap.remove();
            appState.detailMiniMap = null;
        }
        appState.detailMiniMap = L.map('detailMiniMap', {
            zoomControl: false,
            attributionControl: false,
            dragging: false,
            scrollWheelZoom: false
        });

        applyCartoTileLayer(appState.detailMiniMap, appState.currentMapStyle, false);

        const coords = (run.pathCoords && run.pathCoords.length > 1) ? run.pathCoords : run.waypoints;
        if (coords && coords.length > 0) {
            const poly = L.polyline(coords, { color: '#FC4C02', weight: 4 }).addTo(appState.detailMiniMap);
            L.circleMarker(coords[0], { radius: 5, color: '#fff', fillColor: '#10B981', fillOpacity: 1, weight: 2 }).addTo(appState.detailMiniMap);
            L.circleMarker(coords[coords.length - 1], { radius: 5, color: '#fff', fillColor: '#FC4C02', fillOpacity: 1, weight: 2 }).addTo(appState.detailMiniMap);
            appState.detailMiniMap.fitBounds(poly.getBounds(), { padding: [24, 24] });
        } else {
            appState.detailMiniMap.setView(DEFAULT_CENTER, 14);
        }
    }, 60);
}

function closeRunDetailModal() {
    document.getElementById('runDetailModal').classList.add('hidden');
}

function deleteRun(runId) {
    appState.runs = appState.runs.filter(r => r.id !== runId);
    persistRunsLocal();
    closeRunDetailModal();
    renderHistoryView();
    showToast('Run removed from log', '🗑️');
    scheduleAutoDriveUpdate('Run deleted');
}

function exportData() {
    const payload = {
        app: 'RunLog',
        exportedAt: new Date().toISOString(),
        weeklyGoalKm: appState.weeklyGoalKm,
        runs: appState.runs,
        savedRoutes: appState.savedRoutes
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `runlog-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded', '💾');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const parsed = JSON.parse(e.target.result);
            if (Array.isArray(parsed.runs)) {
                appState.runs = parsed.runs;
                persistRunsLocal();
            }
            if (Array.isArray(parsed.savedRoutes)) {
                appState.savedRoutes = parsed.savedRoutes.filter(r => !r.isSample);
                persistRoutesLocal();
            }
            if (typeof parsed.weeklyGoalKm === 'number' && parsed.weeklyGoalKm > 0) {
                appState.weeklyGoalKm = parsed.weeklyGoalKm;
                persistWeeklyGoalLocal();
            }
            renderHistoryView();
            renderSavedRoutesView();
            showToast('Backup restored successfully!', '✅');
            scheduleAutoDriveUpdate('Backup imported');
        } catch (err) {
            showToast('Invalid backup JSON file', '⚠️');
        }
        event.target.value = '';
    };
    reader.readAsText(file);
}