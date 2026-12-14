import { useEffect, useState } from "react";
import api from "../api/axios";

const statusBadge = {
  pending: "bg-warning text-dark",
  approved: "bg-success",
  rejected: "bg-danger",
  cancelled: "bg-secondary",
  confirmed: "bg-primary",
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);

  const load = async () => {
    try {
      const { data } = await api.get("/bookings/mine");
      setBookings(data);
    } catch (err) {
      console.error("Failed to load bookings:", err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Cancel a pending booking
  const cancel = async (id) => {
    try {
      await api.put(`/bookings/${id}/cancel`);
      load();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to cancel booking"
      );
    }
  };

  // Delete a cancelled booking
  const deleteBooking = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this cancelled booking?"
    );

    if (!confirmDelete) return;

    try {
      console.log("Sending DELETE request for booking:", id);

const response = await api.delete(`/bookings/${id}`);

console.log("DELETE response:", response.data);

      // Remove it immediately from the screen
      setBookings((current) =>
        current.filter((booking) => booking._id !== id)
      );

      alert("Cancelled booking deleted successfully.");
    } catch (err) {
alert(
  "Delete failed: " +
  (err.response?.data?.message || err.message)
);

console.log("DELETE ERROR:", err);
    }
  };

  return (
    <div className="container py-4">

      <h2 className="mb-3">My Bookings</h2>

      {bookings.length === 0 ? (
        <p className="text-muted">
          No booking requests yet. Browse properties to get started.
        </p>
      ) : (
        <div className="table-responsive">

          <table className="table table-bordered align-middle">

            <thead>
              <tr>
                <th>Property</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {bookings.map((b) => (
                <tr key={b._id}>

                  <td>
                    {b.property?.title}
                  </td>

                  <td>
                    {new Date(
                      b.requestedDate
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        statusBadge[b.status]
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td>

                    {/* Pending booking */}
                    {b.status === "pending" && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => cancel(b._id)}
                      >
                        Cancel
                      </button>
                    )}

                    {/* Cancelled booking */}
                    {b.status === "cancelled" && (
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          deleteBooking(b._id)
                        }
                      >
                        Delete
                      </button>
                    )}

                    {/* Approved / rejected */}
                    {(b.status === "approved" ||
                      b.status === "rejected" ||
                      b.status === "confirmed") && (
                      <span className="text-muted">
                        —
                      </span>
                    )}

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}