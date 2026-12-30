import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';

function validateParticipantsInput(rawValue) {
  const trimmed = rawValue.trim();
  if (trimmed === '') {
    return {valid: true, value: ''};
  }
  if (!/^\d+$/.test(trimmed)) {
    return {valid: false, error: 'Số người dự họp phải là số nguyên dương'};
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return {valid: false, error: 'Số người dự họp phải là số nguyên dương'};
  }
  return {valid: true, value: trimmed};
}

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [participants, setParticipants] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const validation = validateParticipantsInput(participants);
    if (!validation.valid) {
      setError(validation.error);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (validation.value !== '') {
      params.set('minCapacity', validation.value);
    }

    fetch(`/api/rooms?${params.toString()}`, {signal: controller.signal})
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error || 'Không tải được danh sách phòng');
        }
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRooms(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!cancelled && err.name !== 'AbortError') {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, participants]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className="filter-field" htmlFor="participant-filter">
          <span>Số người dự họp:</span>
          <input
            id="participant-filter"
            type="text"
            inputMode="numeric"
            className="filter-input"
            value={participants}
            onChange={(event) => setParticipants(event.target.value)}
            placeholder="Tất cả"
            aria-label="Lọc theo số người dự họp"
          />
        </label>
      </div>

      {error && (
        <p className="feedback error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : !error && rooms.length === 0 ? (
        <p className="muted-text">Không có phòng phù hợp với số người đã nhập.</p>
      ) : !error ? (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
