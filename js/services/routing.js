function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

async function computeSegment(p1, p2) {
    if (appState.routingMode === 'freehand') {
        return {
            coords: [[p1.lat, p1.lng], [p2.lat, p2.lng]],
            distanceKm: haversineKm(p1.lat, p1.lng, p2.lat, p2.lng)
        };
    }

    setRoutingSpinner(true);
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4500);

        const url = `https://router.project-osrm.org/route/v1/foot/${p1.lng},${p1.lat};${p2.lng},${p2.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error('OSRM response not ok');
        const data = await res.json();

        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            const route = data.routes[0];
            const coords = route.geometry.coordinates.map(c => [c[1], c[0]]);
            const distanceKm = route.distance / 1000;
            setRoutingSpinner(false);
            return { coords, distanceKm };
        }
        throw new Error('No route found');
    } catch (err) {
        setRoutingSpinner(false);
        return {
            coords: [[p1.lat, p1.lng], [p2.lat, p2.lng]],
            distanceKm: haversineKm(p1.lat, p1.lng, p2.lat, p2.lng)
        };
    }
}
