import { useCallback, useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { LoaderCircle, LocateFixed, MapPin, Phone, Store } from "lucide-react";
import { Geolocation } from "@capacitor/geolocation";
import { authFetch } from "../api";
import { useLanguage } from "../i18n/useLanguage";
import { formatNumber } from "../i18n/translations";
import { localiseApiError } from "../i18n/errors";

L.Marker.prototype.options.icon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const BENGALURU = [12.9716, 77.5946];

function Recenter({ position, stores }) {
  const map = useMap();
  useEffect(() => {
    const points = [
      position,
      ...stores
        .map((s) => [Number(s.lat), Number(s.lng)])
        .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng)),
    ];
    if (points.length > 1) {
      map.fitBounds(points, { padding: [36, 36], maxZoom: 14 });
    } else {
      map.setView(position, 13);
    }
  }, [position, stores, map]);
  return null;
}

const roundCoord = (value) => Math.round(Number(value) * 100) / 100;

export default function StoresNearMe({ apiUrl }) {
  const { language, t } = useLanguage();
  const [position, setPosition] = useState(BENGALURU);
  const [stores, setStores] = useState([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [usingLocation, setUsingLocation] = useState(false);

  const load = useCallback(
    async (lat, lng) => {
      setLoading(true);
      try {
        const res = await authFetch(`${apiUrl}/stores`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lat: roundCoord(lat),
            lng: roundCoord(lng),
          }),
        });
        const data = await res.json().catch(() => []);
        if (!res.ok) {
          throw new Error(localiseApiError(language, data, "errStoresLoad"));
        }
        setStores(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Stores load failed:", err.message);
setNotice(err.message || t("errStoresLoad"));
        setStores([]);
      } finally {
        setLoading(false);
      }
    },
    [apiUrl, language, t]
  );

  // Default view never requests location. The user opts in below.
  useEffect(() => {
    load(...BENGALURU);
  }, [load]);

  async function useMyLocation() {
    setLocating(true);
    setNotice("");
    try {
      const permission = await Geolocation.requestPermissions({
        permissions: ["coarseLocation"],
      }).catch(() => null);
      if (
        permission &&
        permission.coarseLocation !== "granted" &&
        permission.location !== "granted"
      ) {
        throw new Error("denied");
      }
      const result = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      });
      const pos = [
        roundCoord(result.coords.latitude),
        roundCoord(result.coords.longitude),
      ];
      setPosition(pos);
      setUsingLocation(true);
      await load(...pos);
    } catch {
      setUsingLocation(false);
      setPosition(BENGALURU);
setNotice(t("locationDeniedNotice"));
      await load(...BENGALURU);
    } finally {
      setLocating(false);
    }
  }

  if (loading) {
    return (
      <div className="rm2-loading" role="status">
        <LoaderCircle size={20} className="rm2-spin" />
        <p>{t("findingStores")}</p>
      </div>
    );
  }

  return (
    <div className="rm2-stagger">
      {notice && (
        <div className="rm2-alert-warning" role="status">
          <MapPin size={18} />
          <p>{notice}</p>
        </div>
      )}

      <div className="rm2-stores-head">
        <div>
          <p className="rm2-eyebrow">{t("repairShops")}</p>
          <h3>{t("storesNearMe")}</h3>
        </div>
        {stores.length > 0 && (
          <span className="rm2-chip rm2-chip-green green">
            <Store size={13} />
            {t("storesFound", { count: formatNumber(language, stores.length) })}
          </span>
        )}
      </div>

      <section className="rm2-panel rm2-location-card">
        <div>
          <h4 className="rm2-panel-title">{t("findStoresNearYou")}</h4>
          <p className="rm2-panel-sub">
{t("locationExplanation")} <a href="/privacy">{t("privacyPolicy")}</a>.
          </p>
        </div>
        <button
          type="button"
          className="rm2-btn rm2-btn-primary"
          onClick={useMyLocation}
          disabled={locating}
        >
          {locating ? (
            <LoaderCircle size={16} className="rm2-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={16} aria-hidden="true" />
          )}
          {locating
            ? t("findingLocation")
            : usingLocation
              ? t("updateLocation")
              : t("useApproximateLocation")}
        </button>
      </section>

      <div className="rm2-stores-layout">
        <div className="rm2-map-shell">
          <MapContainer center={position} zoom={13} scrollWheelZoom={false} className="rm2-map">
            <TileLayer
              attribution={t("osmAttribution")}
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Recenter position={position} stores={stores} />
            <Marker position={position}>
              <Popup>
                <strong>{usingLocation ? t("yourApproximateArea") : t("bengaluru")}</strong>
                <p>{t("searchShopsAround")}</p>
                <a
                  href="https://www.google.com/maps/search/repair+shops+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("openGoogleMaps")}
                </a>
              </Popup>
            </Marker>
            {stores.map((s) => (
              <Marker key={s.id} position={[Number(s.lat), Number(s.lng)]}>
                <Popup>
                  <strong>{s.name}</strong>
                  <p>{s.address}</p>
                  <p>{s.phone}</p>
                  <p>{t("kmAway", { distance: formatNumber(language, Number(s.distance_km), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })}</p>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {stores.length > 0 ? (
          <div className="rm2-store-list">
            {stores.map((s) => (
              <article key={s.id} className="rm2-store-card">
                <div className="rm2-store-head">
                  <span className="rm2-icon-tile rm2-icon-tile-amber amber">
                    <Store size={18} />
                  </span>
                  <h4 className="rm2-store-name">{s.name}</h4>
                </div>
                <p className="rm2-store-meta">
                  <MapPin size={14} /> <span>{s.address}</span>
                </p>
                <p className="rm2-store-meta">
                  <Phone size={14} /> <span>{s.phone}</span>
                </p>
                <span className="rm2-chip rm2-chip-green green">
                  {t("kmAway", { distance: formatNumber(language, Number(s.distance_km), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="rm2-empty">
            <span className="rm2-empty-icon">
              <Store size={22} />
            </span>
            <h4>{t("noStoresTitle")}</h4>
            <p className="rm2-sub">
{t("noStoresDesc")}
            </p>
            <a
              href="https://www.google.com/maps/search/repair+shops+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="rm2-btn rm2-btn-secondary"
            >
              <MapPin size={16} />
              {t("openGoogleMaps")}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
