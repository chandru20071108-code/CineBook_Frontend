
const BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5001/api"
).replace(/\/+$/, "");

async function request(path, options = {}) {
  const token = localStorage.getItem("cinebookToken");

  let res;

  try {
    res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      }
    });
  } catch {
    throw new Error("Cannot reach the server. Please check your backend URL.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      localStorage.removeItem("cinebookToken");
      localStorage.removeItem("cinebookSession");
      window.location.assign("/login");
    }

    const err = new Error(
      data.message || "Something went wrong. Please try again."
    );

    err.status = res.status;
    err.data = data;

    throw err;
  }

  return data;
}

export const api = {
  register: (body) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  login: (body) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  getMovies: () => request("/movies"),

  getMovie: (id) => request(`/movies/${id}`),

  getBookingDates: () => request("/movies/dates"),

  getTakenSeats: (id, date, time) =>
    request(
      `/movies/${id}/seats?date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`
    ),

  book: (body) =>
    request("/bookings", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  myBookings: () => request("/bookings/my"),

  cancelBooking: (reference) =>
    request(`/bookings/${reference}`, {
      method: "DELETE"
    })
};
