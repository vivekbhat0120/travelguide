export async function reverseGeocode(latitude, longitude) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
    );

    if (!response.ok) {
      throw new Error("Unable to find place name.");
    }

    const data = await response.json();

    return (
      data.name ||
      data.address?.suburb ||
      data.address?.town ||
      data.address?.city ||
      data.address?.village ||
      data.display_name ||
      "Selected location"
    );
  } catch {
    return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  }
}

export function getCurrentLocation({
  desiredAccuracyMeters = 50,
  maxWaitMs = 8000,
} = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported."));
      return;
    }

    let bestPosition = null;
    let settled = false;
    let watchId = null;
    let timerId = null;

    const finish = async (position) => {
      if (settled) return;
      settled = true;

      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (timerId !== null) {
        clearTimeout(timerId);
      }

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      const accuracy = Math.round(position.coords.accuracy);
      const placeName = await reverseGeocode(latitude, longitude);

      resolve({
        latitude,
        longitude,
        accuracy,
        placeName,
      });
    };

    const fail = (message) => {
      if (settled) return;
      settled = true;

      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (timerId !== null) {
        clearTimeout(timerId);
      }

      reject(new Error(message));
    };

    timerId = setTimeout(() => {
      if (bestPosition) {
        finish(bestPosition);
      } else {
        fail("Location request timed out.");
      }
    }, maxWaitMs);

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        if (
          !bestPosition ||
          position.coords.accuracy < bestPosition.coords.accuracy
        ) {
          bestPosition = position;
        }

        if (position.coords.accuracy <= desiredAccuracyMeters) {
          finish(position);
        }
      },
      (error) => {
        if (bestPosition) {
          finish(bestPosition);
        } else {
          fail(error.message || "Unable to detect location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: maxWaitMs,
        maximumAge: 0,
      }
    );
  });
}
