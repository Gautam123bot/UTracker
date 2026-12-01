
import React, { useEffect, useState } from "react";
import API from "./api";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
});

function AdminDashboard() {
  const [users, setUsers] = useState([]);

  const fetchLocations = async () => {
    try {
      const response = await API.get("/admin/locations");
      setUsers(response.data);
    } catch (error) {
      console.error("Unable to fetch locations", error);
    }
  };

  useEffect(() => {
    fetchLocations();

    const interval = setInterval(fetchLocations, 5000);

    return () => clearInterval(interval);
  }, []);

  const activeUsers = users.filter(
    (user) =>
      user.sharing_active &&
      user.latitude !== null &&
      user.longitude !== null
  );

  return (
    <div className="dashboard">
      <h2>Admin Location Dashboard</h2>

      <div className="stats">
        <div className="stat-card">
          <h3>{users.length}</h3>
          <p>Total Users</p>
        </div>

        <div className="stat-card">
          <h3>{activeUsers.length}</h3>
          <p>Currently Sharing</p>
        </div>
      </div>

      <h3>Registered Users</h3>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
            <th>Last Update</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.user_id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                {user.sharing_active ? "Sharing" : "Stopped"}
              </td>
              <td>
                {user.updated_at
                  ? new Date(user.updated_at).toLocaleString()
                  : "Never"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Live Locations</h3>

      <MapContainer
        center={[26.1542, 85.8918]}
        zoom={7}
        style={{ height: "500px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {activeUsers.map((user) => (
          <Marker
            key={user.user_id}
            position={[user.latitude, user.longitude]}
          >
            <Popup>
              <b>{user.name}</b>
              <br />
              Latitude: {user.latitude}
              <br />
              Longitude: {user.longitude}
              <br />
              Accuracy: {user.accuracy} meters
              <br />
              Updated: {user.updated_at
                ? new Date(user.updated_at).toLocaleString()
                : "Unknown"}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default AdminDashboard;
