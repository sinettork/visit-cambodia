type Result =
  | { ok: true; lat: number; lng: number }
  | { ok: false; reason: "denied" | "timeout" | "unavailable" };

export function locateOnce(geo: Geolocation | undefined): Promise<Result> {
  return new Promise(resolve => {
    const unavailable = () => resolve({ ok: false, reason: "unavailable" });
    if (!geo) return unavailable();
    try {
      geo.getCurrentPosition(({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
          return unavailable();
        }
        resolve({ ok: true, lat, lng });
      }, ({ code }) => {
        resolve({ ok: false, reason: code === 1 ? "denied" : code === 3 ? "timeout" : "unavailable" });
      }, { enableHighAccuracy: false, maximumAge: 60_000, timeout: 12_000 });
    } catch { unavailable(); }
  });
}
