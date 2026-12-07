let toastTimer = null;

function showToast(msg, icon = '●') {
    const toast = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    document.getElementById('toastIcon').textContent = icon;

    toast.classList.remove('opacity-0', '-translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', '-translate-y-4');
    }, 2600);
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatPace(secPerKm) {
    if (!isFinite(secPerKm) || secPerKm <= 0) return '--:--';
    const pMins = Math.floor(secPerKm / 60);
    const pSecs = Math.round(secPerKm % 60);
    if (pSecs === 60) return `${pMins + 1}:00`;
    return `${pMins}:${pSecs < 10 ? '0' : ''}${pSecs}`;
}

function formatDuration(totalSeconds) {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
        return `${hrs}h ${mins < 10 ? '0' : ''}${mins}m`;
    }
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
