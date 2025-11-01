import React, { useEffect, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";

// Tamil text-to-speech helper
function speak(text, lang = "ta-IN") {
  if ("speechSynthesis" in window) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
}

export default function App() {
  const [districts, setDistricts] = useState([]);
  const [selected, setSelected] = useState("");
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [districtInfo, setDistrictInfo] = useState(null);
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  // Tamil Nadu district data fallback
  const districtData = [
    { id: 1, name: "Chennai", area: "426 sq km", taluks: ["Egmore", "Mambalam", "Guindy", "Velachery", "Tondiarpet"] },
    { id: 2, name: "Coimbatore", area: "3,725.54 sq km", taluks: ["Coimbatore North", "Pollachi", "Sulur", "Mettupalayam"] },
    { id: 3, name: "Madurai", area: "3,741.73 sq km", taluks: ["Madurai North", "Madurai South", "Melur", "Usilampatti"] },
    { id: 4, name: "Tiruchirappalli", area: "4,509 sq km", taluks: ["Lalgudi", "Manapparai", "Musiri", "Srirangam"] },
    { id: 5, name: "Salem", area: "5,245 sq km", taluks: ["Salem", "Omalur", "Attur", "Mettur"] },
    { id: 6, name: "Tirunelveli", area: "6,823 sq km", taluks: ["Tirunelveli", "Ambasamudram", "Sankarankovil", "Tenkasi"] },
    { id: 7, name: "Erode", area: "5,692 sq km", taluks: ["Erode", "Gobichettipalayam", "Bhavani", "Sathyamangalam"] },
    { id: 8, name: "Thanjavur", area: "3,411 sq km", taluks: ["Thanjavur", "Kumbakonam", "Pattukkottai", "Orathanadu"] },
    { id: 9, name: "Tiruppur", area: "5,187 sq km", taluks: ["Tiruppur", "Udumalaipettai", "Avinashi", "Dharapuram"] },
    { id: 10, name: "Kancheepuram", area: "1,761 sq km", taluks: ["Kancheepuram", "Sriperumbudur", "Uthiramerur", "Walajabad"] },
    { id: 11, name: "Thoothukudi", area: "4,745 sq km", taluks: ["Thoothukudi", "Tiruchendur", "Srivaikuntam", "Kovilpatti"] },
    { id: 12, name: "Dindigul", area: "6,058 sq km", taluks: ["Dindigul", "Palani", "Oddanchatram", "Nilakottai"] },
    { id: 13, name: "Krishnagiri", area: "5,143 sq km", taluks: ["Krishnagiri", "Hosur", "Denkanikottai", "Pochampalli"] },
    { id: 14, name: "Nagapattinam", area: "2,716 sq km", taluks: ["Nagapattinam", "Mayiladuthurai", "Vedaranyam", "Sirkazhi"] },
    { id: 15, name: "Villupuram", area: "7,194 sq km", taluks: ["Villupuram", "Kallakurichi", "Tindivanam", "Gingee"] },
    { id: 16, name: "Tiruvallur", area: "3,427 sq km", taluks: ["Tiruvallur", "Avadi", "Ponneri", "Gummidipoondi"] },
    { id: 17, name: "Vellore", area: "6,077 sq km", taluks: ["Vellore", "Ambur", "Gudiyatham", "Tirupattur"] },
  ];

  // Load district list from backend or fallback
  useEffect(() => {
    fetch(`${API_BASE}/api/districts`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list) => setDistricts(Array.isArray(list) ? list : districtData.map((d) => ({ id: d.id, name: d.name }))))
      .catch(() => {
        console.warn("Using fallback Tamil Nadu district list.");
        setDistricts(districtData.map((d) => ({ id: d.id, name: d.name })));
      });
  }, []);

  async function loadDistrictByName(name) {
    const match = districtData.find((d) => d.name.toLowerCase() === name.toLowerCase());
    if (match) await loadDistrict(match.id);
    else alert(`District "${name}" not found.`);
  }

  function loadDistrict(id) {
    const districtId = Number(id);
    const info = districtData.find((d) => d.id === districtId);
    setDistrictInfo(info || null);
    setSelected(districtId);
    setLoading(true);

    fetch(`${API_BASE}/api/district/${districtId}/summary`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setSummary(Array.isArray(data) ? data : []);
        setLoading(false);
        if (data?.length) {
          const latest = data[data.length - 1];
          speak(`கடந்த மாதம் ${latest.person_days} வேலை நாட்கள் உருவானது`, "ta-IN");
        }
      })
      .catch(() => {
        setLoading(false);
        alert("Data unavailable for this district.");
      });
  }

  function tryUseLocation() {
    if (!navigator.geolocation) return alert("Geolocation not available");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`${API_BASE}/api/reverse-geocode?lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data?.district) await loadDistrictByName(data.district);
        } catch {
          alert("Failed to get district from location.");
        }
      },
      () => alert("Location denied or failed.")
    );
  }

  function handleSelect(e) {
    loadDistrict(e.target.value);
  }

  // ----------- APP ROUTER -----------
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/register" />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={user ? (
            <Dashboard
              user={user}
              districts={districts}
              selected={selected}
              districtInfo={districtInfo}
              summary={summary}
              loading={loading}
              tryUseLocation={tryUseLocation}
              handleSelect={handleSelect}
            />
          ) : (
            <Navigate to="/login" />
          )}
        />
      </Routes>
    </BrowserRouter>
  );
}
