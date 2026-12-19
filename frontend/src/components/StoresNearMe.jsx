import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { LoaderCircle, MapPin, Phone, Store } from "lucide-react";
import { authFetch } from "../api";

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

export default function StoresNearMe({ apiUrl }) {
  const [position, setPosition] = useState(BENGALURU);
  const [stores, setStores] = useState([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async (lat, lng) => {
      try {
        const res = await authFetch(`${apiUrl}/stores?lat=${lat}&lng=${lng}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setStores(await res.json());
      } catch (err) {
        console.error("Stores load failed:", err.message);
        setNotice("Could not load stores.");
      } finally {
        setLoading(false);
      }
    };

    if (!navigator.geolocation) {
      setNotice("Location not supported, showing Bengaluru.");
      load(...BENGALURU);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = [p.coords.latitude, p.coords.longitude];
        setPosition(pos);
        load(...pos);
      },
      () => {
        setNotice("Location denied, showing Bengaluru.");
        load(...BENGALURU);
      }
    );
  }, [apiUrl]);

  if (loading) {
    return (
      <div className="rm2-loading" role="status">
        <LoaderCircle size={20} className="rm2-spin" />
        <p>Finding stores near you...</p>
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
          <p className="rm2-eyebrow">Repair shops</p>
          <h3>Stores Near Me</h3>
        </div>
        {stores.length > 0 && (
          <span className="rm2-chip rm2-chip-green green">
            <Store size={13} />
            {stores.length} found
          </span>
        )}
      </div>

      <div className="rm2-stores-layout">
        <div className="rm2-map-shell">
          <MapContainer center={position} zoom={13} scrollWheelZoom={false} className="rm2-map">
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Recenter position={position} stores={stores} />
            <Marker position={position}>
              <Popup>
                <strong>You are here</strong>
                <p>Search for repair shops around this location.</p>
                <a
                  href="https://www.google.com/maps/search/repair+shops+near+me"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps
                </a>
              </Popup>
            </Marker>
            {stores.map((s) => (
              <Marker key={s.id} position={[Number(s.lat), Number(s.lng)]}>
                <Popup>
                  <strong>{s.name}</strong>
                  <p>{s.address}</p>
                  <p>{s.phone}</p>
                  <p>{Number(s.distance_km).toFixed(1)} km away</p>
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
                  {Number(s.distance_km).toFixed(1)} km away
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="rm2-empty">
            <span className="rm2-empty-icon">
              <Store size={22} />
            </span>
            <h4>No stores nearby yet</h4>
            <p className="rm2-sub">
              No registered stores near you yet. Try again later, or search
              Google Maps for repair shops in your area.
            </p>
            <a
              href="https://www.google.com/maps/search/repair+shops+near+me"
              target="_blank"
              rel="noreferrer"
              className="rm2-btn rm2-btn-secondary"
            >
              <MapPin size={16} />
              Open in Google Maps
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
