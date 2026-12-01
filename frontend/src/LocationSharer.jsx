
import React, { useState, useRef } from "react";
import API from "./api";

function LocationSharer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState(null);
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState("Not sharing");

  const watchId = useRef(null);

  // Register user
  const registerUser = async () => {
    try {
      const response = await API.post("/users", {
        name,
        email
      });

      setUserId(response.data.id);
      setStatus("Registered successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Registration failed");
    }
  };

  // Start GPS tracking
  const startSharing = () => {
    if (!userId) {
      alert("Please register first");
      return;
    }

    if (!navigator.geolocation) {
      alert("Geolocation is not supported");
      return;
    }

    if (watchId.current !== null) return;

    setStatus("Requesting location permission...");

    watchId.current = navigator.geolocation.watchPosition(
      async (position) => {
        const data = {
          user_id: userId,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };

        setLocation(data);
        setStatus("Sharing location");

        try {
          await API.post("/location/update", data);
        } catch (error) {
          console.error("Upload failed", error);
          setStatus("Location upload failed");
        }
      },
      (error) => {
        setStatus(`GPS error: ${error.message}`);

        if (watchId.current !== null) {
          navigator.geolocation.clearWatch(watchId.current);
          watchId.current = null;
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );
  };

  // Stop GPS tracking
  const stopSharing = async () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    if (userId) {
      try {
        await API.post(`/location/stop/${userId}`);
      } catch (error) {
        console.error(error);
      }
    }

    setStatus("Not sharing");
  };

  return (
    <div className="panel">
      <h2>Share My Location</h2>

      {!userId && (
        <>
          <input
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button onClick={registerUser}>
            Register
          </button>
        </>
      )}

      {userId && <p>User ID: {userId}</p>}

      <h3>Status: {status}</h3>

      {location && (
        <div>
          <p>Latitude: {location.latitude}</p>
          <p>Longitude: {location.longitude}</p>
          <p>Accuracy: {location.accuracy} meters</p>
        </div>
      )}

      <button
        onClick={startSharing}
        disabled={!userId || watchId.current !== null}
      >
        Start Sharing
      </button>

      <button onClick={stopSharing}>
        Stop Sharing
      </button>
    </div>
  );
}

export default LocationSharer;
