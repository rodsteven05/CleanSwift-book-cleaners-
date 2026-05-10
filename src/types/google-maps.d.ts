declare namespace google {
  namespace maps {
    class Map {
      constructor(mapDiv: HTMLElement, opts?: MapOptions);
      fitBounds(bounds: LatLngBounds): void;
    }

    class Marker {
      constructor(opts?: MarkerOptions);
      setMap(map: Map | null): void;
      setPosition(latLng: LatLngLiteral | null): void;
    }

    class DirectionsRenderer {
      constructor(opts?: DirectionsRendererOptions);
      setMap(map: Map | null): void;
      setDirections(result: DirectionsResult | null): void;
    }

    class DirectionsService {
      route(
        request: DirectionsRequest,
        callback: (result: DirectionsResult | null, status: DirectionsStatus) => void,
      ): void;
    }

    class LatLngBounds {
      extend(point: LatLngLiteral): void;
    }

    enum SymbolPath {
      CIRCLE,
    }

    enum TravelMode {
      DRIVING,
    }

    type DirectionsStatus =
      | "OK"
      | "NOT_FOUND"
      | "ZERO_RESULTS"
      | "MAX_WAYPOINTS_EXCEEDED"
      | "INVALID_REQUEST"
      | "OVER_QUERY_LIMIT"
      | "REQUEST_DENIED"
      | "UNKNOWN_ERROR";

    interface MapOptions {
      center?: LatLngLiteral;
      zoom?: number;
      disableDefaultUI?: boolean;
      clickableIcons?: boolean;
      gestureHandling?: string;
    }

    interface MarkerOptions {
      map?: Map | null;
      position?: LatLngLiteral | null;
      title?: string;
      icon?: MarkerIcon;
    }

    interface MarkerIcon {
      path: SymbolPath;
      fillColor?: string;
      fillOpacity?: number;
      strokeColor?: string;
      strokeWeight?: number;
      scale?: number;
    }

    interface DirectionsRendererOptions {
      map?: Map | null;
      suppressMarkers?: boolean;
      polylineOptions?: PolylineOptions;
    }

    interface PolylineOptions {
      strokeColor?: string;
      strokeWeight?: number;
    }

    interface DirectionsRequest {
      origin: LatLngLiteral;
      destination: LatLngLiteral;
      travelMode: TravelMode;
    }

    interface DirectionsResult {
      routes: unknown[];
    }

    interface LatLngLiteral {
      lat: number;
      lng: number;
    }
  }
}

export {};
