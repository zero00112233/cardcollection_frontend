import axios from "axios";

export const API_URL = (
    import.meta.env.VITE_API_URL?.trim() ||
    (import.meta.env.DEV
        ? "http://localhost:8000"
        : window.location.origin)
).replace(/\/+$/, "");

const MyAxios = axios.create({
    baseURL: API_URL,

    withCredentials: true,
    withXSRFToken: true,

    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
});

export default MyAxios;