const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

const SEAT_LOCK_TIMEOUT = 60000; // 1 minute lock timeout in milliseconds

let seats = [
  { id: 1, status: 'available', lockedUntil: null },
  { id: 2, status: 'available', lockedUntil: null },
  { id: 3, status: 'available', lockedUntil: null },
  { id: 4, status: 'available', lockedUntil: null },
  { id: 5, status: 'available', lockedUntil: null },
];

function checkSeatLock(seatId) {
  const seat = seats.find(s => s.id === seatId);
  if (!seat) return { error: 'Seat not found' };
  if (seat.status === 'booked') return { error: 'Seat already booked' };
  if (seat.status === 'locked' && seat.lockedUntil > Date.now()) {
    return { error: 'Seat is currently locked by another user' };
  }
  return { seat };
}

app.get('/seats', (req, res) => {
  res.json(seats);
});

app.post('/seats/:id/lock', (req, res) => {
  const seatId = parseInt(req.params.id);
  const { seat, error } = checkSeatLock(seatId);
  if (error) return res.status(400).json({ error });

  seat.status = 'locked';
  seat.lockedUntil = Date.now() + SEAT_LOCK_TIMEOUT;
  res.json({ message: 'Seat locked successfully', seat });
});

app.post('/seats/:id/confirm', (req, res) => {
  const seatId = parseInt(req.params.id);
  const { seat, error } = checkSeatLock(seatId);
  if (error) return res.status(400).json({ error });

  if (seat.status === 'locked' && seat.lockedUntil > Date.now()) {
    seat.status = 'booked';
    seat.lockedUntil = null;
    res.json({ message: 'Seat booked successfully', seat });
  } else {
    res.status(400).json({ error: 'Seat lock has expired or was not locked' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
