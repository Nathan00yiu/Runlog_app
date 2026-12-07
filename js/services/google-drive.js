function initGoogleTokenClient() {
    const cleanId = (appState.googleClientId || '').trim();
    if (!cleanId) return false;
    if (!window.google || !google.accounts || !google.accounts.oauth2) {
        showToast('Google Sign-In script still loading...', '⏳');
        return false;
    }

    appState.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: cleanId,
        scope: DRIVE_SCOPES,
        callback: async (tokenResponse) => {
            if (tokenResponse.error) {
                console.error('Google Auth Error:', tokenResponse);
                showToast(`Google Sign-In failed: ${tokenResponse.error}`, '⚠️');
                return;
            }
            appState.googleAccessToken = tokenResponse.access_token;

            // Save token + expiry so reloading the page stays logged in and auto-pulls
            const expiresInMs = (Number(tokenResponse.expires_in) || 3500) * 1000;
            localStorage.setItem('runlog_google_token_v1', tokenResponse.access_token);
            localStorage.setItem('runlog_google_token_exp_v1', String(Date.now() + expiresInMs));

            await fetchGoogleUserProfile();
            updateGoogleSyncUI();

            if (appState.pendingSyncAction === 'push') {
                await pushBackupToGoogleDrive(true);
            } else {
                // Default to pulling the newest records from Google Drive on login
                await pullBackupFromGoogleDrive(true);
            }

            // Reset pendingSyncAction so future logins always default to pulling newest data
            appState.pendingSyncAction = 'pull';
        }
    });
    return true;
}

async function fetchGoogleUserProfile() {
    if (!appState.googleAccessToken) return;
    try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${appState.googleAccessToken}` }
        });
        if (res.ok) {
            const info = await res.json();
            appState.googleUserProfile = {
                name: info.name || info.given_name || 'Google Account',
                email: info.email || '',
                picture: info.picture || ''
            };
        }
    } catch (e) {
        console.warn('Could not fetch Google userinfo:', e);
    }
}

function connectAndSyncGoogleDrive() {
    const inputId = document.getElementById('googleClientIdInput').value.trim();
    if (inputId) {
        appState.googleClientId = inputId;
        localStorage.setItem(STORAGE_GOOGLE_CLIENT_ID, appState.googleClientId);
        updateApiKeyStatusIndicators();
    }

    if (!appState.googleClientId) {
        showToast('Paste your Google OAuth Client ID first', '🔑');
        document.getElementById('googleClientIdInput').focus();
        return;
    }

    if (window.location.protocol === 'file:') {
        showToast('Host via HTTPS or localhost for Google Sign-In', '⚠️');
        return;
    }

    appState.pendingSyncAction = appState.googleAccessToken ? 'push' : 'merge';
    if (!initGoogleTokenClient()) return;
    appState.tokenClient.requestAccessToken({ prompt: appState.googleAccessToken ? '' : 'select_account' });
}

function logoutGoogleAccount() {
    clearTimeout(appState.autoSyncTimer);
    const tokenToRevoke = appState.googleAccessToken;

    appState.googleAccessToken = null;
    appState.googleUserProfile = null;
    appState.isSyncingDrive = false;
    localStorage.removeItem(STORAGE_LAST_SYNC);
    localStorage.removeItem('runlog_google_token_v1');
    localStorage.removeItem('runlog_google_token_exp_v1');

    if (tokenToRevoke && window.google && google.accounts && google.accounts.oauth2 && google.accounts.oauth2.revoke) {
        try {
            google.accounts.oauth2.revoke(tokenToRevoke, () => {});
        } catch (e) {
            console.warn('Token revoke warning:', e);
        }
    }

    updateGoogleSyncUI();
    showToast('Logged out of Google account', '👋');
}

function toggleAutoSyncSetting(enabled) {
    appState.autoSyncEnabled = Boolean(enabled);
    localStorage.setItem(STORAGE_AUTO_SYNC, String(appState.autoSyncEnabled));
    updateGoogleSyncUI();
    if (appState.autoSyncEnabled && appState.googleAccessToken) {
        scheduleAutoDriveUpdate('Auto-sync enabled');
    } else {
        showToast(appState.autoSyncEnabled ? 'Auto-sync enabled' : 'Auto-sync paused', '☁️');
    }
}

function pullFromGoogleDrive() {
    if (!appState.googleClientId) return;
    appState.pendingSyncAction = 'pull';
    if (!initGoogleTokenClient()) return;
    appState.tokenClient.requestAccessToken({ prompt: '' });
}

function triggerGoogleSyncFromUI() {
    if (!appState.googleClientId) {
        openMapSettingsModal();
        showToast('Add your Google Client ID to log in', '☁️');
        return;
    }
    appState.pendingSyncAction = appState.googleAccessToken ? 'push' : 'merge';
    if (!initGoogleTokenClient()) return;
    appState.tokenClient.requestAccessToken({ prompt: appState.googleAccessToken ? '' : 'select_account' });
}

function scheduleAutoDriveUpdate(reasonLabel = '') {
    if (!appState.googleAccessToken || !appState.autoSyncEnabled) return;
    clearTimeout(appState.autoSyncTimer);
    updateGoogleSyncUI();
    appState.autoSyncTimer = setTimeout(async () => {
        await pushBackupToGoogleDrive(false, null, reasonLabel);
    }, 600);
}

async function findDriveBackupFile() {
    const query = encodeURIComponent(`name='${DRIVE_BACKUP_FILENAME}' and trashed=false`);
    const url = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}&fields=files(id,name,modifiedTime)`;
    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${appState.googleAccessToken}` }
    });
    if (res.status === 401) {
        appState.googleAccessToken = null;
        appState.googleUserProfile = null;
        updateGoogleSyncUI();
        throw new Error('Session expired — please log in again');
    }
    if (!res.ok) throw new Error('Failed to search Google Drive');
    const data = await res.json();
    return (data.files && data.files.length > 0) ? data.files[0] : null;
}

async function syncMergeWithGoogleDrive(interactive = true) {
    if (!appState.googleAccessToken || appState.isSyncingDrive) return;
    appState.isSyncingDrive = true;
    updateGoogleSyncUI();
    try {
        if (interactive) showToast('Syncing records with Google Drive...', '☁️');
        const existingFile = await findDriveBackupFile();

        if (!existingFile) {
            appState.isSyncingDrive = false;
            await pushBackupToGoogleDrive(interactive, null, 'Initial upload');
            return;
        }

        const dlRes = await fetch(`https://www.googleapis.com/drive/v3/files/${existingFile.id}?alt=media`, {
            headers: { Authorization: `Bearer ${appState.googleAccessToken}` }
        });
        if (!dlRes.ok) throw new Error('Failed to download cloud backup');
        const cloudData = await dlRes.json();

        const mergedRunsMap = new Map();
        (cloudData.runs || []).forEach(r => mergedRunsMap.set(r.id, r));
        appState.runs.forEach(r => mergedRunsMap.set(r.id, r));

        const mergedRoutesMap = new Map();
        (cloudData.savedRoutes || []).forEach(rt => mergedRoutesMap.set(rt.id, rt));
        appState.savedRoutes.forEach(rt => mergedRoutesMap.set(rt.id, rt));

        appState.runs = Array.from(mergedRunsMap.values());
        appState.savedRoutes = Array.from(mergedRoutesMap.values());

        persistRunsLocal();
        persistRoutesLocal();

        renderHistoryView();
        renderSavedRoutesView();

        appState.isSyncingDrive = false;
        await pushBackupToGoogleDrive(false, existingFile.id, 'Synced');
        if (interactive) showToast('Signed in & synced with Google Drive!', '✅');
    } catch (err) {
        console.error('Drive Sync Error:', err);
        if (interactive) showToast(err.message || 'Drive sync error', '⚠️');
    } finally {
        appState.isSyncingDrive = false;
        updateGoogleSyncUI();
    }
}

async function pullBackupFromGoogleDrive(interactive = true) {
    if (!appState.googleAccessToken || appState.isSyncingDrive) return;
    appState.isSyncingDrive = true;
    updateGoogleSyncUI();
    try {
        if (interactive) showToast('Downloading records from Google Drive...', '⬇️');
        const existingFile = await findDriveBackupFile();
        if (!existingFile) {
            if (interactive) showToast('No backup file found in Drive yet', 'ℹ️');
            return;
        }

        const dlRes = await fetch(`https://www.googleapis.com/drive/v3/files/${existingFile.id}?alt=media`, {
            headers: { Authorization: `Bearer ${appState.googleAccessToken}` }
        });
        if (!dlRes.ok) throw new Error('Download failed');
        const cloudData = await dlRes.json();

        if (Array.isArray(cloudData.runs)) {
            appState.runs = cloudData.runs;
            persistRunsLocal();
        }
        if (Array.isArray(cloudData.savedRoutes)) {
            appState.savedRoutes = cloudData.savedRoutes;
            persistRoutesLocal();
        }

        renderHistoryView();
        renderSavedRoutesView();
        markSyncTimestamp();
        if (interactive) showToast('Records restored from Google Drive!', '✅');
    } catch (err) {
        console.error('Drive Pull Error:', err);
        if (interactive) showToast(err.message || 'Could not pull from Drive', '⚠️');
    } finally {
        appState.isSyncingDrive = false;
        updateGoogleSyncUI();
    }
}

async function pushBackupToGoogleDrive(interactive = true, knownFileId = null, reasonLabel = '') {
    if (!appState.googleAccessToken) return;
    appState.isSyncingDrive = true;
    updateGoogleSyncUI();
    try {
        const fileId = knownFileId || (await findDriveBackupFile())?.id;
        const payload = JSON.stringify({
            app: 'RunLog',
            updatedAt: new Date().toISOString(),
            userEmail: appState.googleUserProfile?.email || '',
            runs: appState.runs,
            savedRoutes: appState.savedRoutes
        });

        if (fileId) {
            const patchRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${appState.googleAccessToken}`,
                    'Content-Type': 'application/json'
                },
                body: payload
            });
            if (patchRes.status === 401) {
                appState.googleAccessToken = null;
                appState.googleUserProfile = null;
                throw new Error('Session expired — please log in again');
            }
            if (!patchRes.ok) throw new Error('Failed to update Drive backup');
        } else {
            const metadata = {
                name: DRIVE_BACKUP_FILENAME,
                parents: ['appDataFolder']
            };
            const form = new FormData();
            form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
            form.append('file', new Blob([payload], { type: 'application/json' }));

            const postRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
                method: 'POST',
                headers: { Authorization: `Bearer ${appState.googleAccessToken}` },
                body: form
            });
            if (!postRes.ok) throw new Error('Failed to create Drive backup');
        }

        markSyncTimestamp();
        if (interactive) {
            showToast('Updated records in Google Drive!', '☁️');
        } else if (reasonLabel) {
            showToast(`Auto-saved to Drive (${reasonLabel})`, '☁️');
        }
    } catch (err) {
        console.error('Drive Push Error:', err);
        if (interactive || err.message.includes('expired')) {
            showToast(err.message || 'Drive upload failed', '⚠️');
        }
    } finally {
        appState.isSyncingDrive = false;
        updateGoogleSyncUI();
    }
}

function markSyncTimestamp() {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    localStorage.setItem(STORAGE_LAST_SYNC, nowStr);
    updateGoogleSyncUI();
}

function updateGoogleSyncUI() {
    const isConnected = Boolean(appState.googleAccessToken);
    const hasClientId = Boolean((appState.googleClientId || '').trim());
    const lastSync = localStorage.getItem(STORAGE_LAST_SYNC);

    const badge = document.getElementById('googleConnectionBadge');
    const profileCard = document.getElementById('googleProfileCard');
    const avatarImg = document.getElementById('googleAvatarImg');
    const avatarFallback = document.getElementById('googleAvatarFallback');
    const userNameEl = document.getElementById('googleUserName');
    const userEmailEl = document.getElementById('googleUserEmail');
    const autoSyncCb = document.getElementById('autoSyncCheckbox');

    const connectLabel = document.getElementById('googleConnectBtnLabel');
    const pullBtn = document.getElementById('googlePullBtn');
    const cloudDot = document.getElementById('cloudStatusDot');
    const accountChip = document.getElementById('headerAccountChip');
    const historySub = document.getElementById('historyCloudSubtext');
    const historySyncText = document.getElementById('historySyncBtnText');

    if (autoSyncCb) autoSyncCb.checked = appState.autoSyncEnabled;

    if (isConnected) {
        profileCard.classList.remove('hidden');
        const displayName = appState.googleUserProfile?.name || 'Google Account';
        const displayEmail = appState.googleUserProfile?.email || 'Connected to Google Drive';
        userNameEl.textContent = displayName;
        userEmailEl.textContent = displayEmail;

        if (appState.googleUserProfile?.picture) {
            avatarImg.src = appState.googleUserProfile.picture;
            avatarImg.classList.remove('hidden');
            avatarFallback.classList.add('hidden');
        } else {
            avatarImg.classList.add('hidden');
            avatarFallback.classList.remove('hidden');
            avatarFallback.textContent = (displayName[0] || 'G').toUpperCase();
        }

        if (appState.isSyncingDrive) {
            badge.textContent = '↻ Updating...';
            badge.className = 'px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold';
            cloudDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping';
            historySub.textContent = `Updating Google Drive for ${displayEmail}...`;
            historySyncText.textContent = 'Syncing...';
        } else {
            badge.textContent = lastSync ? `● Auto-Sync (${lastSync})` : '● Signed In';
            badge.className = 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold';
            cloudDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
            historySub.textContent = `${displayEmail} • ${appState.autoSyncEnabled ? 'Auto-sync ON' : 'Auto-sync OFF'}${lastSync ? ` (${lastSync})` : ''}`;
            historySyncText.textContent = 'Sync Now';
        }

        connectLabel.textContent = 'Sync Now';
        pullBtn.classList.remove('hidden');

        if (accountChip) {
            accountChip.textContent = appState.googleUserProfile?.email ? appState.googleUserProfile.email.split('@')[0] : 'Google';
            accountChip.classList.remove('hidden');
        }
    } else {
        profileCard.classList.add('hidden');
        pullBtn.classList.add('hidden');
        if (accountChip) accountChip.classList.add('hidden');

        if (hasClientId) {
            badge.textContent = 'Signed Out';
            badge.className = 'px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold';
            connectLabel.textContent = 'Log in with Google';
            cloudDot.className = 'w-2.5 h-2.5 rounded-full bg-brand animate-pulse';
            historySub.textContent = 'Signed out • Local storage active';
            historySyncText.textContent = 'Log In & Sync';
        } else {
            badge.textContent = 'Not Configured';
            badge.className = 'px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold';
            connectLabel.textContent = 'Log in with Google';
            cloudDot.className = 'w-2.5 h-2.5 rounded-full bg-brand animate-pulse';
            historySub.textContent = 'Local storage • Configure Google sign-in in ⚙️';
            historySyncText.textContent = 'Google Sync';
        }
    }
}
