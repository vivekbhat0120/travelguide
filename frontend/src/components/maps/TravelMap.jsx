import { useEffect, useRef } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";

const DEFAULT_CENTER = [14.62, 74.84];

const START_PIN_ICON = L.divIcon({
  className: "travel-map__start-pin",
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#1677ff;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
});

function getValidCoordinates(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return [lat, lng];
}

function FitAllMarkers({
  places,
  stops,
  startLocation,
  routeCoordinates,
}) {
  const map = useMap();
  const lastStartRef = useRef(null);

  useEffect(() => {
    const startCoordinates = startLocation
      ? getValidCoordinates(
          startLocation.latitude,
          startLocation.longitude
        )
      : null;

    // Skip refitting if only startLocation changed via manual drag/click
    const isManualStartUpdate =
      startLocation?.isManual &&
      lastStartRef.current &&
      routeCoordinates.length === 0;

    if (startCoordinates) {
      lastStartRef.current = startCoordinates;
    }

    if (isManualStartUpdate) {
      return;
    }

    const placeCoordinates = places
      .map((place) =>
        getValidCoordinates(
          place.latitude,
          place.longitude
        )
      )
      .filter(Boolean);

    const stopCoordinates = stops
      .map((place) =>
        getValidCoordinates(
          place.latitude,
          place.longitude
        )
      )
      .filter(Boolean);

    const coordinates =
      routeCoordinates.length > 0
        ? [
            ...routeCoordinates,
            ...(startCoordinates ? [startCoordinates] : []),
          ]
        : [
            ...placeCoordinates,
            ...stopCoordinates,
            ...(startCoordinates ? [startCoordinates] : []),
          ];

    if (coordinates.length > 0) {
      map.fitBounds(coordinates, {
        padding: [50, 50],
        maxZoom: 14,
      });
    }
  }, [
    map,
    places,
    stops,
    startLocation,
    routeCoordinates,
  ]);

  return null;
}

function MapClickPicker({ active, onPick }) {
  useMapEvents({
    click(event) {
      if (active && onPick) {
        onPick(event.latlng.lat, event.latlng.lng);
      }
    },
  });

  return null;
}

function TravelMap({
  stops = [],
  nearbyPlaces = [],
  onSelectPlace,
  startLocation,
  onChangeStartLocation,
  pickStartMode = false,
  routeGeometry,
}) {
  const firstPlace = nearbyPlaces.find((place) =>
    getValidCoordinates(
      place.latitude,
      place.longitude
    )
  );

  const initialCenter = startLocation
    ? getValidCoordinates(
        startLocation.latitude,
        startLocation.longitude
      )
    : firstPlace
      ? getValidCoordinates(
          firstPlace.latitude,
          firstPlace.longitude
        )
      : DEFAULT_CENTER;

  // Convert GeoJSON [longitude, latitude]
  // into Leaflet [latitude, longitude].
  const routeCoordinates =
    routeGeometry?.type === "LineString" &&
    Array.isArray(routeGeometry.coordinates)
      ? routeGeometry.coordinates
          .map(([longitude, latitude]) =>
            getValidCoordinates(latitude, longitude)
          )
          .filter(Boolean)
      : [];

  return (
    <MapContainer
      center={initialCenter}
      zoom={11}
      style={{
        height: "450px",
        width: "100%",
        cursor: pickStartMode ? "crosshair" : undefined,
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitAllMarkers
        places={nearbyPlaces}
        stops={stops}
        startLocation={startLocation}
        routeCoordinates={routeCoordinates}
      />

      <MapClickPicker
        active={pickStartMode}
        onPick={onChangeStartLocation}
      />

      {/* Actual generated road route */}
      {routeCoordinates.length > 1 && (
        <Polyline
          positions={routeCoordinates}
          pathOptions={{
            color: "#1677ff",
            weight: 7,
            opacity: 1,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}

      {/* Guest's current / starting location (draggable) */}
      {startLocation && (
        <Marker
          position={[
            startLocation.latitude,
            startLocation.longitude,
          ]}
          icon={START_PIN_ICON}
          draggable={Boolean(onChangeStartLocation)}
          eventHandlers={
            onChangeStartLocation
              ? {
                  dragend: (event) => {
                    const { lat, lng } = event.target.getLatLng();
                    onChangeStartLocation(lat, lng);
                  },
                }
              : undefined
          }
        >
          <Popup>
            <strong>Starting Point</strong>
            <br />
            {startLocation.placeName || "Your location"}
            {onChangeStartLocation && (
              <>
                <br />
                <small>Drag this blue pin to adjust.</small>
              </>
            )}
          </Popup>
        </Marker>
      )}

      {/* Selected destinations */}
      {stops.map((place) => {
        const position = getValidCoordinates(
          place.latitude,
          place.longitude
        );

        if (!position) return null;

        return (
          <Marker
            key={`stop-${place.id}`}
            position={position}
          >
            <Popup>{place.name}</Popup>
          </Marker>
        );
      })}

      {/* All available destinations */}
      {nearbyPlaces.map((place) => {
        const position = getValidCoordinates(
          place.latitude,
          place.longitude
        );

        if (!position) return null;

        return (
          <Marker
            key={place.id}
            position={position}
          >
            <Popup>
              <strong>{place.name}</strong>
              <br />
              {place.category || "Destination"}
              <br />
              <button
                onClick={() =>
                  onSelectPlace?.(place)
                }
              >
                Select this place
              </button>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default TravelMap;
