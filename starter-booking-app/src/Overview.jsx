import {useEffect, useState} from 'react';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

export default function Overview({onBookRoom}) {
  const [data, setData] = useState(null);
  const [dateFilter, setDateFilter] = useState('');
  const [includeCancelled, setIncludeCancelled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (dateFilter) params.set('date', dateFilter);
    if (includeCancelled) params.set('includeCancelled', 'true');
    const query = params.toString();

    fetch(`/api/overview${query ? `?${query}` : ''}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được dữ liệu tổng quan');
        return response.json();
      })
      .then((payload) => {
        if (active) {
          setData(payload);
          setError('');
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [dateFilter, includeCancelled]);

  return (
    <section aria-label="Tổng quan tình hình đặt phòng">
      <p className="rooms-subtitle">
        Theo dõi nhanh tình trạng phòng họp, lịch đang hiệu lực và lịch đã hủy.
      </p>

      <div className="overview-toolbar">
        <label className="overview-date-label">
          Lọc theo ngày
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
          />
        </label>
        {dateFilter && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setDateFilter('')}
          >
            Tất cả các ngày
          </button>
        )}
        <label className="overview-checkbox">
          <input
            type="checkbox"
            checked={includeCancelled}
            onChange={(event) => setIncludeCancelled(event.target.checked)}
          />
          Hiện cả lịch đã hủy
        </label>
      </div>

      {loading && <p className="status-text">Đang tải tổng quan...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && data && (
        <>
          <div className="kpi-grid">
            <article className="kpi-card">
              <span className="kpi-label">Tổng số phòng</span>
              <strong className="kpi-value">{data.summary.totalRooms}</strong>
            </article>
            <article className="kpi-card">
              <span className="kpi-label">Lịch hiệu lực</span>
              <strong className="kpi-value">{data.summary.activeBookings}</strong>
            </article>
            <article className="kpi-card">
              <span className="kpi-label">Đang hiển thị</span>
              <strong className="kpi-value">{data.summary.filteredBookings}</strong>
            </article>
            <article className="kpi-card">
              <span className="kpi-label">Lịch đã hủy (được lưu)</span>
              <strong className="kpi-value">{data.summary.cancelledBookings}</strong>
            </article>
          </div>

          <div className="overview-rooms">
            {data.rooms.map((room) => (
              <article key={room.id} className="overview-room-card">
                <div className="overview-room-header">
                  <div>
                    <h2 className="room-name">{room.name}</h2>
                    <p className="room-capacity">
                      Sức chứa: {room.capacity} người · {room.activeCount} lịch hiệu lực
                      {room.cancelledCount > 0 ? ` · ${room.cancelledCount} đã hủy` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id)}
                  >
                    Đặt phòng này
                  </button>
                </div>

                {room.bookings.length === 0 ? (
                  <p className="overview-empty">
                    {dateFilter ? 'Phòng đang trống trong ngày đã chọn.' : 'Chưa có lịch hiển thị.'}
                  </p>
                ) : (
                  <ul className="overview-booking-list">
                    {room.bookings.map((booking) => (
                      <li
                        key={booking.id}
                        className={
                          booking.cancelledAt
                            ? 'overview-booking-item is-cancelled'
                            : 'overview-booking-item'
                        }
                      >
                        <div>
                          <strong>{booking.title}</strong>
                          <span className="overview-booking-meta">
                            {' '}
                            · {booking.owner} · {formatDate(booking.date)} ({booking.startTime}–{booking.endTime})
                          </span>
                        </div>
                        <span
                          className={
                            booking.cancelledAt ? 'status-badge cancelled' : 'status-badge active'
                          }
                        >
                          {booking.cancelledAt ? 'Đã hủy' : 'Hiệu lực'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
