const API_BASE_URL = "http://localhost:5000/api";

export const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export default API_BASE_URL;