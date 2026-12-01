
import React, { useState } from "react";
import LocationSharer from "./LocationSharer";
import AdminDashboard from "./AdminDashboard";
import "./App.css";

function App() {
  const [page, setPage] = useState("user");

  return (
    <div className="app">
      <h1>Live Location Tracker</h1>

      <nav>
        <button onClick={() => setPage("user")}>
          User Portal
        </button>

        <button onClick={() => setPage("admin")}>
          Admin Dashboard
        </button>
      </nav>

      {page === "user" && <LocationSharer />}
      {page === "admin" && <AdminDashboard />}
    </div>
  );
}

export default App;
