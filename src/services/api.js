// frontend/src/services/api.js
const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";

export async function fetchDistrictData(state, district) {
  try {
    const response = await fetch(`${API_BASE}/api/district/${district}/summary`);
    if (!response.ok) throw new Error("Failed to fetch district data");
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Error fetching data:", err);
    throw err;
  }
}

export async function fetchDistrictList() {
  try {
    const response = await fetch(`${API_BASE}/api/districts`);
    if (!response.ok) throw new Error("Failed to fetch district list");
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Error fetching district list:", err);
    throw err;
  }
}

