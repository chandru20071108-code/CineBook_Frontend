# CineBook – Frontend Only

This project contains only the React frontend. There is no Spring Boot backend, server API, or MySQL database.

## Folder structure

```text
api/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── MovieCard.jsx
│   │   └── Seat.jsx
│   ├── data/
│   │   └── movies.js
│   ├── pages/
│   │   ├── Movies.jsx
│   │   └── Booking.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Run

1. Open the `api` folder in VS Code.
2. Open the terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL shown by Vite (usually `http://localhost:5173`).

## Features
- Movie listing with search and genre filter
- Movie details and showtime selection
- Interactive seat selection
- Occupied-seat demo states
- Customer detail form
- Ticket total calculation
- Demo booking confirmation and reference
- Saves demo bookings in browser localStorage
- Responsive layout

## Important
This is a frontend-only demo. Movie data and showtimes are local sample data. Bookings are stored in the browser's localStorage. No real payment is collected and no server/database is connected.
