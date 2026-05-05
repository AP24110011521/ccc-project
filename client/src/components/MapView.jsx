import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapClickHandler({ onMapAdd }) {
  useMapEvents({
    click(event) {
      onMapAdd({
        name: `Pinned Stop (${event.latlng.lat.toFixed(3)}, ${event.latlng.lng.toFixed(3)})`,
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

function MapViewport({ locations, routeCoordinates }) {
  const map = useMap();

  useEffect(() => {
    const points =
      routeCoordinates?.length > 0
        ? routeCoordinates
        : locations.map((location) => [location.latitude, location.longitude]);

    if (points.length === 0) {
      map.setView([20.5937, 78.9629], 5);
      return;
    }

    if (points.length === 1) {
      map.setView(points[0], 11);
      return;
    }

    map.fitBounds(points, { padding: [40, 40] });
  }, [locations, map, routeCoordinates]);

  return null;
}

function MapView({ locations, routeCoordinates, onMapAdd }) {
  return (
    <div className="map-shell">
      <MapContainer center={[20.5937, 78.9629]} zoom={5} className="map-frame">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapAdd={onMapAdd} />
        <MapViewport locations={locations} routeCoordinates={routeCoordinates} />

        {locations.map((location, index) => (
          <Marker
            key={location.id}
            position={[location.latitude, location.longitude]}
          >
            <Popup>
              <strong>{location.name}</strong>
              <br />
              Input order: {index + 1}
            </Popup>
          </Marker>
        ))}

        {routeCoordinates?.length > 1 ? (
          <Polyline positions={routeCoordinates} pathOptions={{ color: "#f97316", weight: 5 }} />
        ) : null}
      </MapContainer>
    </div>
  );
}

export default MapView;

