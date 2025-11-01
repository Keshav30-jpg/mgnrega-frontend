import React, { useEffect, useState } from "react";

const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";

function speak(text, lang = "ta-IN") {
  if ("speechSynthesis" in window) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
}

export default function Dashboard({ user }) {
  const [districts, setDistricts] = useState([]); // from backend or fallback
  const [selectedId, setSelectedId] = useState(""); // backend id (use for API)
  const [selectedName, setSelectedName] = useState(""); // resolved name
  const [districtInfo, setDistrictInfo] = useState(null); // local metadata by name
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(false);

  // Local fallback metadata keyed by name (use name lookup, not ids)
  const districtDataByName = {
    "Chennai": { area: "426 sq km", taluks: ["Egmore", "Mambalam", "Guindy", "Velachery", "Tondiarpet"] },
    "Coimbatore": { area: "3,725.54 sq km", taluks: ["Coimbatore North", "Pollachi", "Sulur", "Mettupalayam"] },
    "Madurai": { area: "3,741.73 sq km", taluks: ["Madurai North", "Madurai South", "Melur", "Usilampatti"] },
    "Tiruchirappalli": { area: "4,509 sq km", taluks: ["Lalgudi", "Manapparai", "Musiri", "Srirangam"] },
    "Salem": { area: "5,245 sq km", taluks: ["Salem", "Omalur", "Attur", "Mettur"] },
    "Tirunelveli": { area: "6,823 sq km", taluks: ["Tirunelveli", "Ambasamudram", "Sankarankovil", "Tenkasi"] },
    "Erode": { area: "5,692 sq km", taluks: ["Erode", "Gobichettipalayam", "Bhavani", "Sathyamangalam"] },
    "Thanjavur": { area: "3,411 sq km", taluks: ["Thanjavur", "Kumbakonam", "Pattukkottai", "Orathanadu"] },
    "Tiruppur": { area: "5,187 sq km", taluks: ["Tiruppur", "Udumalaipettai", "Avinashi", "Dharapuram"] },
    "Kancheepuram": { area: "1,761 sq km", taluks: ["Kancheepuram", "Sriperumbudur", "Uthiramerur", "Walajabad"] },
    "Thoothukudi": { area: "4,745 sq km", taluks: ["Thoothukudi", "Tiruchendur", "Srivaikuntam", "Kovilpatti"] },
    "Dindigul": { area: "6,058 sq km", taluks: ["Dindigul", "Palani", "Oddanchatram", "Nilakottai"] },
    "Krishnagiri": { area: "5,143 sq km", taluks: ["Krishnagiri", "Hosur", "Denkanikottai", "Pochampalli"] },
    "Nagapattinam": { area: "2,716 sq km", taluks: ["Nagapattinam", "Mayiladuthurai", "Vedaranyam", "Sirkazhi"] },
    "Villupuram": { area: "7,194 sq km", taluks: ["Villupuram", "Kallakurichi", "Tindivanam", "Gingee"] },
    "Tiruvallur": { area: "3,427 sq km", taluks: ["Tiruvallur", "Avadi", "Ponneri", "Gummidipoondi"] },
    "Vellore": { area: "6,077 sq km", taluks: ["Vellore", "Ambur", "Gudiyatham", "Tirupattur"] }
  };

  // load districts from backend, fallback to keys of districtDataByName
  useEffect(() => {
    fetch(`${API_BASE}/api/districts`)
      .then((r) => {
        if (!r.ok) throw new Error("no districts list");
        return r.json();
      })
      .then((list) => {
        // backend might return array of {id, name}
        if (Array.isArray(list) && list.length) {
          setDistricts(list);
          console.log("Loaded districts from backend:", list);
        } else {
          const fallback = Object.keys(districtDataByName).map((name, i) => ({ id: i + 1, name }));
          setDistricts(fallback);
          console.log("Using fallback districts:", fallback);
        }
      })
      .catch((err) => {
        console.warn("Failed to load districts from backend, using fallback. Error:", err);
        const fallback = Object.keys(districtDataByName).map((name, i) => ({ id: i + 1, name }));
        setDistricts(fallback);
      });
  }, []);

  // fetch MGNREGA summary for a backend district id
  function fetchSummaryForDistrictId(districtId) {
    if (!districtId) return;
    console.log("Fetching summary for district id:", districtId);
    setLoading(true);
    fetch(`${API_BASE}/api/district/${districtId}/summary`)
      .then((r) => {
        if (!r.ok) {
          // log status for debugging
          console.warn("Backend returned non-ok for summary:", r.status);
          throw new Error("no summary");
        }
        return r.json();
      })
      .then((data) => {
        console.log("Fetched summary data:", data);
        setSummary(Array.isArray(data) ? data : []);
        setLoading(false);
        if (Array.isArray(data) && data.length) {
          const latest = data[data.length - 1];
          speak(`கடந்த மாதம் ${latest.person_days} வேலை நாட்கள் உருவானது`, "ta-IN");
        }
      })
      .catch((err) => {
        console.error("Error fetching summary:", err);
        setSummary([]);
        setLoading(false);
      });
  }

  // when user selects a district from dropdown
  function handleSelect(e) {
    const id = Number(e.target.value);
    setSelectedId(id);

    // find the name using backend-provided list (source of truth)
    const match = districts.find((d) => Number(d.id) === id);
    const name = match ? match.name : "";
    setSelectedName(name);

    // set local district info by name (fallback metadata)
    const localInfo = name ? (districtDataByName[name] || null) : null;
    setDistrictInfo(localInfo);

    console.log("Selected id ->", id, "name ->", name, "localInfo ->", localInfo);

    // fetch summary using backend id
    fetchSummaryForDistrictId(id);
  }

  return (
    <div className="dashboard">
      <header className="header">
        <h1>🏛️ MGNREGA — தமிழ்நாடு மாவட்ட விவரங்கள்</h1>
        <p>Welcome, {user?.name || "Guest"}!</p>
      </header>

      <section style={{ textAlign: "center", margin: "18px 0" }}>
        <select
          onChange={handleSelect}
          value={selectedId || ""}
          className="select-district"
          style={{ padding: "10px 14px", fontSize: 16 }}
        >
          <option value="">— மாவட்டத்தை தேர்வு செய் (Select District) —</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </section>

      {/* local metadata card (shows area + taluks) */}
      {selectedName && (
        <div className="district-card" style={{ maxWidth: 900, margin: "10px auto" }}>
          <h2 style={{ marginTop: 8 }}>{selectedName}</h2>
          {districtInfo ? (
            <>
              <p>📏 Area: {districtInfo.area}</p>
              <h4>🏠 Taluks</h4>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {districtInfo.taluks.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </>
          ) : (
            <p style={{ color: "#666", fontStyle: "italic" }}>
              No local metadata (area/taluks) available for {selectedName}.
            </p>
          )}
        </div>
      )}

      {/* summary / charts area */}
      {loading && <p style={{ textAlign: "center" }}>Loading MGNREGA data…</p>}

      {!loading && summary && summary.length > 0 ? (
        <section style={{ maxWidth: 980, margin: "18px auto" }}>
          <div className="cards" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            {(() => {
              const latest = summary[summary.length - 1];
              return (
                <>
                  <div className="card">
                    <div className="card-title">Beneficiaries</div>
                    <div className="card-value">{latest.persons}</div>
                  </div>
                  <div className="card">
                    <div className="card-title">Workdays</div>
                    <div className="card-value">{latest.person_days}</div>
                  </div>
                  <div className="card">
                    <div className="card-title">Wages (₹)</div>
                    <div className="card-value">{latest.wages}</div>
                  </div>
                </>
              );
            })()}
          </div>

          <h3 style={{ textAlign: "center", marginTop: 18 }}>Last 12 months</h3>
          <div className="month-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: 12 }}>
            {summary.slice(-12).map((m) => (
              <div key={`${m.year}-${m.month}`} className="month-card" style={{ minWidth: 160, padding: 10, background: "#fff", borderRadius: 8, boxShadow: "0 2px 6px rgba(0,0,0,0.06)" }}>
                <div style={{ fontWeight: 700 }}>{m.month}/{m.year}</div>
                <div>Workdays: {m.person_days}</div>
                <div>Wages: ₹{m.wages}</div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        !loading && selectedId && (
          <p style={{ textAlign: "center", color: "#777", marginTop: 18 }}>
            No MGNREGA summary data available for the selected district.
          </p>
        )
      )}
    </div>
  );
}
