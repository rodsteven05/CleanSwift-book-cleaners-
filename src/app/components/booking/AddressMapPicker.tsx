import { useEffect, useMemo, useRef, useState } from "react";
import L, { type LatLngExpression, type Map as LeafletMap, type Marker as LeafletMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, LocateFixed, MapPin, RefreshCw } from "lucide-react";

type AddressDetails = {
  fullAddress: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  notes?: string;
};

type MapSearchResult = {
  display_name?: string;
  lat?: string;
  lon?: string;
};

type ReverseGeocodeResult = {
  display_name?: string;
  address?: {
    road?: string;
    pedestrian?: string;
    neighbourhood?: string;
    suburb?: string;
    quarter?: string;
    village?: string;
    hamlet?: string;
    barangay?: string;
    city?: string;
    town?: string;
    municipality?: string;
    province?: string;
    state?: string;
    postcode?: string;
  };
};

type AddressMapPickerProps = {
  value: AddressDetails;
  onChange: (nextValue: AddressDetails) => void;
  onValidityChange?: (isValid: boolean) => void;
};

const DEFAULT_CENTER: LatLngExpression = [7.1907, 125.4553];
const DEFAULT_ZOOM = 14;

function isValidCoordinate(value: unknown) {
  return typeof value === "number" && Number.isFinite(value);
}

function buildFullAddress(details: ReverseGeocodeResult["address"], fallback: string) {
  const parts = [
    details?.road || details?.pedestrian || details?.neighbourhood || details?.suburb || details?.quarter || details?.village || details?.hamlet || details?.barangay,
    details?.city || details?.town || details?.municipality,
    details?.province || details?.state,
    details?.postcode,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : fallback;
}

function normalizeAddress(result: ReverseGeocodeResult, lat: number, lng: number): AddressDetails {
  const address = result.address;
  const fallback = result.display_name || "Pinned location";
  return {
    fullAddress: result.display_name || buildFullAddress(address, fallback),
    street: address?.road || address?.pedestrian || address?.neighbourhood || address?.suburb || address?.quarter || address?.village || address?.hamlet || address?.barangay || "",
    barangay: address?.barangay || address?.suburb || address?.neighbourhood || address?.quarter || "",
    city: address?.city || address?.town || address?.municipality || "",
    province: address?.province || address?.state || "",
    zipCode: address?.postcode || "",
    latitude: lat,
    longitude: lng,
  };
}

function setMarkerIcon(marker: LeafletMarker) {
  marker.setIcon(
    L.divIcon({
      className: "",
      html: `<div style="width: 28px; height: 28px; border-radius: 9999px; background: linear-gradient(135deg, #0ea5e9, #22c55e); border: 3px solid white; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.25); display:flex; align-items:center; justify-content:center;"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.4-6.5-10.2A6.5 6.5 0 1 1 18.5 10.8C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.8" r="2.3"/></svg></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -26],
    }),
  );
}

export function AddressMapPicker({ value, onChange, onValidityChange }: AddressMapPickerProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const searchTimerRef = useRef<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [error, setError] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<Array<{ name: string; lat: number; lng: number }>>([]);

  const currentLatLng = useMemo<LatLngExpression>(() => {
    if (isValidCoordinate(value.latitude) && isValidCoordinate(value.longitude)) {
      return [value.latitude, value.longitude];
    }

    return DEFAULT_CENTER;
  }, [value.latitude, value.longitude]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, { zoomControl: true }).setView(currentLatLng, DEFAULT_ZOOM);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(currentLatLng, { draggable: true }).addTo(map);
    setMarkerIcon(marker);

    const syncAddress = async (lat: number, lng: number) => {
      setGeocoding(true);
      setError("");

      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`);
        if (!response.ok) throw new Error("Reverse geocoding failed");
        const data = (await response.json()) as ReverseGeocodeResult;
        const normalized = normalizeAddress(data, lat, lng);
        onChange(normalized);
      } catch (syncError) {
        console.error("Reverse geocoding error:", syncError);
        setError("Unable to detect the address automatically. You can still edit the fields manually.");
        onChange({
          ...value,
          latitude: lat,
          longitude: lng,
        });
      } finally {
        setGeocoding(false);
      }
    };

    map.on("click", (event) => {
      const { lat, lng } = event.latlng;
      marker.setLatLng([lat, lng]);
      void syncAddress(lat, lng);
    });

    marker.on("dragend", () => {
      const latLng = marker.getLatLng();
      void syncAddress(latLng.lat, latLng.lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;
    onValidityChange?.(Boolean(value.fullAddress || value.street || value.city));

    return () => {
      if (searchTimerRef.current) {
        window.clearTimeout(searchTimerRef.current);
      }
      map.off();
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    map.setView(currentLatLng, map.getZoom(), { animate: true });
    marker.setLatLng(currentLatLng);
    setMarkerIcon(marker);
  }, [currentLatLng]);

  useEffect(() => {
    onValidityChange?.(Boolean(value.fullAddress || value.street || value.city));
  }, [onValidityChange, value.city, value.fullAddress, value.street]);

  const reverseGeocode = async (lat: number, lng: number) => {
    setGeocoding(true);
    setError("");

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`);
      if (!response.ok) throw new Error("Reverse geocoding failed");
      const data = (await response.json()) as ReverseGeocodeResult;
      onChange(normalizeAddress(data, lat, lng));
    } catch (syncError) {
      console.error("Reverse geocoding error:", syncError);
      setError("Unable to detect the address automatically. You can still edit the fields manually.");
    } finally {
      setGeocoding(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
    }

    if (!query.trim()) {
      setSearchSuggestions([]);
      return;
    }

    searchTimerRef.current = window.setTimeout(async () => {
      setSearching(true);
      setError("");

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(query)}`,
        );
        if (!response.ok) throw new Error("Search failed");
        const results = (await response.json()) as MapSearchResult[];
        const nextSuggestions = results
          .filter((item) => item.lat && item.lon && item.display_name)
          .map((item) => ({
            name: item.display_name as string,
            lat: Number(item.lat),
            lng: Number(item.lon),
          }));

        setSearchSuggestions(nextSuggestions);

        if (nextSuggestions.length > 0) {
          const firstResult = nextSuggestions[0];
          const map = mapInstanceRef.current;
          const marker = markerRef.current;
          map?.setView([firstResult.lat, firstResult.lng], 16, { animate: true });
          marker?.setLatLng([firstResult.lat, firstResult.lng]);
          void reverseGeocode(firstResult.lat, firstResult.lng);
        }
      } catch (searchError) {
        console.error("Location search error:", searchError);
        setSearchSuggestions([]);
        setError("Search is temporarily unavailable. You can still pin the map manually.");
      } finally {
        setSearching(false);
      }
    }, 350);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support geolocation.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const map = mapInstanceRef.current;
        const marker = markerRef.current;

        map?.setView([lat, lng], 16, { animate: true });
        marker?.setLatLng([lat, lng]);
        void reverseGeocode(lat, lng);
      },
      () => setError("Unable to access your current location."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const selectSuggestion = (lat: number, lng: number) => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    map?.setView([lat, lng], 16, { animate: true });
    marker?.setLatLng([lat, lng]);
    setSearchSuggestions([]);
    void reverseGeocode(lat, lng);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-gray-800" style={{ fontSize: "0.95rem", fontWeight: 700 }}>
              Search your address
            </p>
            <p className="text-gray-500" style={{ fontSize: "0.8rem" }}>
              Search, click the map, or drag the pin for exact placement.
            </p>
          </div>
          <button
            type="button"
            onClick={useMyLocation}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sky-600 transition-colors hover:bg-sky-100"
            style={{ fontSize: "0.8rem", fontWeight: 600 }}
          >
            <LocateFixed className="h-4 w-4" />
            Use my location
          </button>
        </div>

        <div className="relative mt-4">
          <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 px-3 py-3">
            <Search className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => void handleSearch(event.target.value)}
              placeholder="Search street, city, landmark, barangay..."
              className="w-full bg-transparent outline-none"
              style={{ fontSize: "0.9rem" }}
            />
          </div>

          {searchSuggestions.length > 0 && (
            <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg">
              {searchSuggestions.map((item) => (
                <button
                  key={`${item.lat}-${item.lng}`}
                  type="button"
                  onClick={() => selectSuggestion(item.lat, item.lng)}
                  className="flex w-full items-start gap-3 border-b border-gray-50 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-sky-50"
                >
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-sky-500" />
                  <span className="text-sm text-gray-700">{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
        <div ref={mapRef} className="h-[320px] w-full sm:h-[380px]" />
        <div className="flex items-center justify-between gap-3 border-t border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2 text-gray-500" style={{ fontSize: "0.8rem" }}>
            <RefreshCw className={`h-4 w-4 ${geocoding || searching ? "animate-spin" : ""}`} />
            {geocoding ? "Detecting address..." : searching ? "Searching..." : "Tap map to pin the exact address"}
          </div>
          <div className="text-xs text-gray-400">OpenStreetMap</div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-amber-700" style={{ fontSize: "0.85rem", fontWeight: 500 }}>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-2">
        <Field label="Full Address" value={value.fullAddress} onChange={(next) => onChange({ ...value, fullAddress: next })} placeholder="Automatically detected full address" />
        <Field label="Street" value={value.street} onChange={(next) => onChange({ ...value, street: next })} placeholder="Street / road / subdivision" />
        <Field label="Barangay" value={value.barangay} onChange={(next) => onChange({ ...value, barangay: next })} placeholder="Barangay" />
        <Field label="City" value={value.city} onChange={(next) => onChange({ ...value, city: next })} placeholder="City / municipality" />
        <Field label="Province" value={value.province} onChange={(next) => onChange({ ...value, province: next })} placeholder="Province / state" />
        <Field label="ZIP Code" value={value.zipCode} onChange={(next) => onChange({ ...value, zipCode: next })} placeholder="ZIP code" />
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
        <label className="block">
          <span className="mb-1.5 block text-gray-700" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
            Delivery Notes / Special Instructions
          </span>
          <textarea
            value={value.notes ?? ""}
            onChange={(event) => onChange({ ...value, notes: event.target.value })}
            placeholder="Gate code, unit number, parking instructions, landmarks..."
            rows={3}
            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-colors focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            style={{ fontSize: "0.9rem", resize: "none" }}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ReadOnlyField label="Latitude" value={value.latitude.toFixed(6)} />
        <ReadOnlyField label="Longitude" value={value.longitude.toFixed(6)} />
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-gray-700" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-colors focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
        style={{ fontSize: "0.9rem" }}
      />
    </label>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3">
      <p className="mb-1 text-gray-500" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
        {label}
      </p>
      <p className="text-gray-800" style={{ fontSize: "0.9rem", fontWeight: 600 }}>
        {value}
      </p>
    </div>
  );
}
