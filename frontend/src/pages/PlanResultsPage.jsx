
import { useEffect, useState } from "react";
import TravelMap from "../components/maps/TravelMap";
import {
  fetchDestinations,
  generateCircularRoute,
} from "../services/maps";
import {
  getCurrentLocation,
  reverseGeocode,
} from "../services/location";

export default function PlanResultsPage() {
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [selectedPlaces, setSelectedPlaces] = useState([]);
  const [startLocation, setStartLocation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState("");
  const [pickStartMode, setPickStartMode] = useState(false);

  const [routeData, setRouteData] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState("");

  const detectLocation = () => {
    setLocationLoading(true);
    setLocationError("");

    getCurrentLocation()
      .then((location) => {
        setStartLocation({ ...location, isManual: false });
        setRouteData(null);
      })
      .catch((err) => {
        setLocationError(err.message);
      })
      .finally(() => {
        setLocationLoading(false);
      });
  };

  useEffect(() => {
    fetchDestinations()
      .then((places) => {
        setNearbyPlaces(places);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });

    detectLocation();
  }, []);

  const handleManualStartLocation = async (latitude, longitude) => {
    setPickStartMode(false);
    setLocationError("");
    setRouteData(null);
    setRouteError("");
    setStartLocation({
      latitude,
      longitude,
      accuracy: null,
      isManual: true,
      placeName: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
    });

    const placeName = await reverseGeocode(latitude, longitude);
    setStartLocation((current) =>
      current &&
      current.latitude === latitude &&
      current.longitude === longitude
        ? { ...current, placeName }
        : current
    );
  };

  const togglePlace = (place) => {
    setSelectedPlaces((current) => {
      const alreadySelected = current.some(
        (item) => item.id === place.id
      );

      if (alreadySelected) {
        return current.filter(
          (item) => item.id !== place.id
        );
      }

      return [...current, place];
    });

    setRouteData(null);
    setRouteError("");
  };

  const isSelected = (placeId) =>
    selectedPlaces.some(
      (place) => place.id === placeId
    );

  const handleGenerateRoute = async () => {
    if (!startLocation) {
      setRouteError(
        "Your current location is not available."
      );
      return;
    }

    if (selectedPlaces.length === 0) {
      setRouteError(
        "Please select at least one destination."
      );
      return;
    }

    setRouteLoading(true);
    setRouteError("");
    setRouteData(null);

    try {
      const result = await generateCircularRoute(
        startLocation,
        selectedPlaces
      );
      console.log("Complete route response:", result);
      console.log("Route geometry:", result.geometry);
      console.log("Route coordinates:", result.geometry?.coordinates);


      setRouteData(result);
    } catch (err) {
      setRouteError(err.message);
    } finally {
      setRouteLoading(false);
    }
  };

  return (
    <div className="page results-page container">

      <div className="page__header">
        <h1 className="page__title">
          Explore Destinations
        </h1>

        <p className="page__intro">
          Discover nearby places and select the
          destinations you want to visit.
        </p>
      </div>

      {loading && <p>Loading destinations...</p>}

      {error && (
        <p style={{ color: "red" }}>
          Could not load destinations: {error}
        </p>
      )}

      {locationLoading && (
        <p>Detecting your accurate location...</p>
      )}

      {locationError && (
        <p style={{ color: "red" }}>
          Location unavailable: {locationError}.
          Allow location access or pick your start point on the map.
        </p>
      )}

      {startLocation && (
        <div style={{ marginBottom: "16px" }}>
          <p style={{ margin: "0 0 8px" }}>
            <strong>
              {startLocation.isManual
                ? "Custom Starting Location"
                : "Starting Location Detected"}
            </strong>
            <br />
            {startLocation.placeName}
            {typeof startLocation.accuracy === "number" && (
              <span> (accuracy ~{startLocation.accuracy} m)</span>
            )}
          </p>

          {typeof startLocation.accuracy === "number" &&
            startLocation.accuracy > 200 && (
              <p style={{ margin: "0 0 8px", fontSize: "13px", color: "#8a6d3b" }}>
                Browser location is approximate (typical on desktop/Wi-Fi). Drag the blue pin or click &ldquo;Pick Start on Map&rdquo; to set your exact spot.
              </p>
            )}

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={detectLocation}
              disabled={locationLoading}
              style={{ padding: "6px 12px", cursor: "pointer" }}
            >
              {locationLoading ? "Detecting..." : "Retry GPS"}
            </button>

            <button
              type="button"
              onClick={() => setPickStartMode((active) => !active)}
              style={{
                padding: "6px 12px",
                cursor: "pointer",
                background: pickStartMode ? "#1677ff" : undefined,
                color: pickStartMode ? "#ffffff" : undefined,
              }}
            >
              {pickStartMode ? "Click on map to set start..." : "Pick Start on Map"}
            </button>
          </div>
        </div>
      )}

      {!startLocation && !locationLoading && (
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <button
            type="button"
            onClick={detectLocation}
            style={{ padding: "6px 12px", cursor: "pointer" }}
          >
            Retry GPS
          </button>
          <button
            type="button"
            onClick={() => setPickStartMode((active) => !active)}
            style={{
              padding: "6px 12px",
              cursor: "pointer",
              background: pickStartMode ? "#1677ff" : undefined,
              color: pickStartMode ? "#ffffff" : undefined,
            }}
          >
            {pickStartMode ? "Click on map to set start..." : "Pick Start on Map"}
          </button>
        </div>
      )}

      {!loading && !error && (
        <>

          <h2>
            Explore Destinations ({nearbyPlaces.length})
          </h2>

          {/* Map and Route Information */}
          <div
            style={{
              position: "relative",
              marginBottom: "24px",
            }}
          >
            <TravelMap
              nearbyPlaces={nearbyPlaces}
              stops={selectedPlaces}
              onSelectPlace={togglePlace}
              startLocation={startLocation}
              onChangeStartLocation={handleManualStartLocation}
              pickStartMode={pickStartMode}
              routeGeometry={routeData?.geometry}
            />

            {/* Route Information Card */}
            {routeData && (
              <div
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  zIndex: 1000,
                  background: "#ffffff",
                  color: "#222222",
                  padding: "18px",
                  borderRadius: "12px",
                  boxShadow:
                    "0 4px 15px rgba(0,0,0,0.25)",
                  minWidth: "190px",
                  maxWidth: "230px",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 14px",
                    color: "#222222",
                    fontSize: "17px",
                  }}
                >
                  Circular Route
                </h3>

                <p
                  style={{
                    margin: "0 0 4px",
                    color: "#666666",
                    fontSize: "13px",
                  }}
                >
                  Total Distance
                </p>

                <h2
                  style={{
                    margin: "0 0 14px",
                    color: "#1677ff",
                    fontSize: "27px",
                  }}
                >
                  {routeData.distance_km} km
                </h2>

                <p
                  style={{
                    margin: "0 0 4px",
                    color: "#666666",
                    fontSize: "13px",
                  }}
                >
                  Estimated Duration
                </p>

                <h2
                  style={{
                    margin: 0,
                    color: "#222222",
                    fontSize: "24px",
                  }}
                >
                  {routeData.duration_minutes} min
                </h2>

                <p
                  style={{
                    fontSize: "12px",
                    color: "#666666",
                    margin: "12px 0 0",
                    lineHeight: "1.5",
                  }}
                >
                  Starts and ends at your
                  current location.
                </p>
              </div>
            )}
          </div>

          {/* Available Destinations */}
          <h2>Available Places</h2>

          {nearbyPlaces.map((place) => (
            <div
              key={place.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                padding: "12px",
                marginBottom: "10px",
                border: "1px solid #ddd",
                borderRadius: "8px",
              }}
            >
              <div>
                <strong>{place.name}</strong>

                <p style={{ margin: "4px 0 0" }}>
                  {place.category || "Destination"}
                </p>
              </div>

              <button
                onClick={() => togglePlace(place)}
                style={{
                  padding: "8px 14px",
                  cursor: "pointer",
                }}
              >
                {isSelected(place.id)
                  ? "Remove"
                  : "Select"}
              </button>
            </div>
          ))}

          {/* Selected Destinations */}
          <h2>
            Selected Destinations (
            {selectedPlaces.length})
          </h2>

          {selectedPlaces.length === 0 ? (
            <p>
              Select places from the map or list above.
            </p>
          ) : (
            <ol>
              {selectedPlaces.map((place) => (
                <li key={place.id}>
                  {place.name}
                </li>
              ))}
            </ol>
          )}

          {/* Generate Route Button */}
          <button
            onClick={handleGenerateRoute}
            disabled={
              !startLocation ||
              selectedPlaces.length === 0 ||
              routeLoading
            }
            style={{
              padding: "12px 20px",
              marginTop: "16px",
              cursor: "pointer",
              opacity:
                !startLocation ||
                selectedPlaces.length === 0 ||
                routeLoading
                  ? 0.6
                  : 1,
            }}
          >
            {routeLoading
              ? "Generating route..."
              : "Generate Circular Route"}
          </button>

          {routeError && (
            <p
              style={{
                color: "red",
                marginTop: "12px",
              }}
            >
              {routeError}
            </p>
          )}

        </>
      )}

    </div>
  );
}
