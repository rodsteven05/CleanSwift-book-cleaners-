import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation, MapPin, Wifi } from "lucide-react";

type LatLng = {
  lat: number;
  lng: number;
};

type TrackingLiveMapProps = {
  cleanerLocation?: LatLng | null;
  customerLocation?: LatLng | null;
  cleanerName: string;
  bookingStatusLabel: string;
  liveEnabled?: boolean;
  cleanerStatus?: string;
};

const DEFAULT_CENTER: LatLng = { lat: 7.1907, lng: 125.4553 };

function getMarkerIcon(color: string, label: string) {
  return L.divIcon({
    className: "",
    html: `<div style="
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: ${color};
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.24);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 10px;
      font-weight: 700;
    ">${label}</div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

export function TrackingLiveMap({
  cleanerLocation,
  customerLocation,
  cleanerName,
  bookingStatusLabel,
  liveEnabled = true,
  cleanerStatus = "On the way",
}: TrackingLiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const cleanerMarkerRef = useRef<L.Marker | null>(null);
  const customerMarkerRef = useRef<L.Marker | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const cleanerLabelRef = useRef<Root | null>(null);
  const customerLabelRef = useRef<Root | null>(null);
  const [mapError, setMapError] = useState("");

  const visibleCenter = useMemo(() => cleanerLocation || customerLocation || DEFAULT_CENTER, [cleanerLocation, customerLocation]);

  useEffect(() => {
    if (!mapContainerRef.current) {
      return;
    }

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([visibleCenter.lat, visibleCenter.lng], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    mapRef.current = map;
    setMapError("");

    return () => {
      cleanerLabelRef.current?.unmount();
      customerLabelRef.current?.unmount();
      cleanerLabelRef.current = null;
      customerLabelRef.current = null;
      map.remove();
      mapRef.current = null;
      cleanerMarkerRef.current = null;
      customerMarkerRef.current = null;
      routeRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    map.setView([visibleCenter.lat, visibleCenter.lng], cleanerLocation && customerLocation ? map.getZoom() : 13, {
      animate: true,
    });

    if (cleanerLocation) {
      if (!cleanerMarkerRef.current) {
        cleanerMarkerRef.current = L.marker([cleanerLocation.lat, cleanerLocation.lng], {
          icon: getMarkerIcon("#0ea5e9", "C"),
        }).addTo(map);

        cleanerLabelRef.current = createRoot(
          L.DomUtil.create("div") as HTMLDivElement,
        );
      } else {
        cleanerMarkerRef.current.setLatLng([cleanerLocation.lat, cleanerLocation.lng]);
      }
    }

    if (customerLocation) {
      if (!customerMarkerRef.current) {
        customerMarkerRef.current = L.marker([customerLocation.lat, customerLocation.lng], {
          icon: getMarkerIcon("#22c55e", "Y"),
        }).addTo(map);

        customerLabelRef.current = createRoot(
          L.DomUtil.create("div") as HTMLDivElement,
        );
      } else {
        customerMarkerRef.current.setLatLng([customerLocation.lat, customerLocation.lng]);
      }
    }

    if (routeRef.current) {
      routeRef.current.removeFrom(map);
      routeRef.current = null;
    }

    const points = [cleanerLocation, customerLocation].filter(Boolean) as LatLng[];
    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map((point) => [point.lat, point.lng]));
      map.fitBounds(bounds, { padding: [30, 30] });
    }

    if (liveEnabled && cleanerLocation && customerLocation) {
      routeRef.current = L.polyline(
        [
          [cleanerLocation.lat, cleanerLocation.lng],
          [customerLocation.lat, customerLocation.lng],
        ],
        {
          color: "#0ea5e9",
          weight: 4,
          dashArray: "10, 10",
          opacity: 0.9,
        },
      ).addTo(map);
    }
  }, [cleanerLocation, customerLocation, liveEnabled, visibleCenter]);

  return (
    <div className="rounded-3xl overflow-hidden border border-sky-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-gray-800" style={{ fontSize: "1.05rem", fontWeight: 700 }}>
            Live Tracking
          </h2>
          <p className="text-gray-500" style={{ fontSize: "0.85rem" }}>
            {bookingStatusLabel}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
          <Wifi className="w-4 h-4" />
          <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>LIVE</span>
        </div>
      </div>

      <div className="relative h-[320px] bg-gradient-to-br from-sky-50 via-white to-emerald-50">
        <div ref={mapContainerRef} className="absolute inset-0" />
        {mapError && (
          <div className="absolute inset-x-0 top-3 mx-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-700 shadow-sm">
            {mapError}
          </div>
        )}

        <div className="absolute left-4 top-4 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100">
              <Navigation className="h-5 w-5 text-sky-600" />
            </div>
            <div>
              <p className="text-gray-800" style={{ fontSize: "0.9rem", fontWeight: 700 }}>
                {cleanerName}
              </p>
              <p className="text-gray-500" style={{ fontSize: "0.75rem" }}>
                {cleanerStatus}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-2 shadow-lg backdrop-blur">
          <p className="text-gray-500" style={{ fontSize: "0.72rem" }}>
            Tracking updates automatically via Firebase
          </p>
        </div>
      </div>
    </div>
  );
}
