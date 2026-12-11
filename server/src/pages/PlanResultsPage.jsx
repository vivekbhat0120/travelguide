
import { useEffect, useState } from "react";
import TravelMap from "../components/maps/TravelMap";
import {
  fetchDestinations,
  generateCircularRoute,
} from "../services/maps";
import { getCurrentLocation } from "../services/location";

export default function PlanResultsPage() {
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [selectedPlaces, setSelectedPlaces] = useState([]);
  const [startLocation, setStartLocation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");

  const [routeData, setRouteData] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState("");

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

    getCurrentLocation()
      .then((location) => {
        setStartLocation(location);
        console.log("Guest location:", location);
      })
      .catch((err) => {
        setLocationError(err.message);
      });
  }, []);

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
      console.log(
        "Route START:",
        result.geometry.coordinates[0]
      );
      console.log(
        "Route END:",
        result.geometry.coordinates[
          result.geometry.coordinates.length - 1
        ]
      );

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

      {!startLocation && !locationError && (
        <p>Detecting your location...</p>
      )}

      {locationError && (
        <p>
          Location unavailable: {locationError}.
          Please allow location access in your browser.
        </p>
      )}

      {startLocation && (
        <p>
          <strong>Starting Location Detected!</strong>
          <br />
          {startLocation.placeName}
        </p>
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
                  padding: "16px",
                  borderRadius: "12px",
                  boxShadow: "0 3px 12px rgba(0,0,0,0.2)",
                  minWidth: "170px",
                }}
              >
                <strong>Circular Route</strong>

                <p
                  style={{
                    margin: "12px 0 4px",
                    color: "#666",
                    fontSize: "13px",
                  }}
                >
                  Total Distance
                </p>

                <h2
                  style={{
                    margin: 0,
                    color: "#1677ff",
                  }}
                >
                  {routeData.distance_km} km
                </h2>

                <p
                  style={{
                    margin: "12px 0 4px",
                    color: "#666",
                    fontSize: "13px",
                  }}
                >
                  Estimated Duration
                </p>

                <h2 style={{ margin: 0 }}>
                  {routeData.duration_minutes} min
                </h2>

                <p
                  style={{
                    fontSize: "12px",
                    color: "#666",
                    marginBottom: 0,
                  }}
                >
                  Starts and ends at your current location.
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
                {isSelected(place.id) ? "Remove" : "Select"}
              </button>
            </div>
          ))}

          {/* Selected Destinations */}
          <h2>
            Selected Destinations ({selectedPlaces.length})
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
