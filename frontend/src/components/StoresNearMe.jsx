import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { authFetch } from "../api";

L.Marker.prototype.options.icon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const BENGALURU = [12.9716, 77.5946];

function Recenter({ position }) {
  const map = useMap();
  useEffect(() => {
    map.setView(position, 13);
  }, [position, map]);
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
    return <p className="rm-loading text-gray-500">Finding stores near you</p>;
  }

  return (
    <div>
      {notice && <p className="rm-alert-warning mb-3 text-sm text-amber-600" role="status">{notice}</p>}

      <div className="rm-map-shell overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
        <MapContainer center={position} zoom={13} style={{ height: 450, width: "100%" }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Recenter position={position} />
          <Marker position={position}>
            <Popup> <h1>YOU ARE HERE</h1>
                <br />
                search for any shops
                <br />
                <a href="https://maps.google.com"> click here</a>
            </Popup>
          </Marker>
          {stores.map((s) => (
            <Marker key={s.id} position={[Number(s.lat), Number(s.lng)]}>
              <Popup>
                <strong>{s.name}</strong>
                <br />
                {s.address}
                <br />
                {s.phone}
                <br />
                {Number(s.distance_km).toFixed(1)} km away
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {stores.length === 0 && !notice && (
        <p className="mt-4 text-gray-500">No registered stores near you yet.</p>
      )}
    </div>
  );
}