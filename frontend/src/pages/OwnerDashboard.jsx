import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const statusBadge = {
  pending: "bg-warning text-dark",
  verified: "bg-success",
  rejected: "bg-danger",
};

export default function OwnerDashboard() {
  const { profile } = useAuth();

const [properties, setProperties] = useState([]);
const [bookings, setBookings] = useState([]);
const [leases, setLeases] = useState([]);
  // Lease upload states
  const [leaseBooking, setLeaseBooking] = useState(null);
  const [leaseStart, setLeaseStart] = useState("");
  const [leaseEnd, setLeaseEnd] = useState("");
  const [leaseFile, setLeaseFile] = useState(null);
  const [leaseUploading, setLeaseUploading] = useState(false);

const load = async () => {
  try {
    const [p, b, l] = await Promise.all([
      api.get("/properties/mine"),
      api.get("/bookings/received"),
      api.get("/leases/mine"),
    ]);

    setProperties(p.data);
    setBookings(b.data);
    setLeases(l.data);
  } catch (err) {
    console.error(err);
  }
};

  useEffect(() => {
    if (profile?.role === "owner" || profile?.role === "admin") {
      load();
    }
  }, [profile]);

  const respond = async (id, decision) => {
    try {
      await api.put(`/bookings/${id}/respond`, { decision });
      load();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update booking"
      );
    }
  };

  const deleteProperty = async (id, title) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${title}"?`
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/properties/${id}`);

      setProperties((current) =>
        current.filter((property) => property._id !== id)
      );

      alert("Property deleted successfully.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete property"
      );
    }
  };

  // Open lease upload form
  const openLeaseForm = (booking) => {
    setLeaseBooking(booking);
    setLeaseStart("");
    setLeaseEnd("");
    setLeaseFile(null);
  };

  // Upload lease document
  const uploadLease = async (e) => {
    e.preventDefault();

    if (!leaseBooking) {
      alert("Please select a lease booking.");
      return;
    }

    if (!leaseFile) {
      alert("Please select a lease document.");
      return;
    }

    if (!leaseStart || !leaseEnd) {
      alert("Please select lease start and end dates.");
      return;
    }

    try {
      setLeaseUploading(true);

      const formData = new FormData();

      formData.append("bookingId", leaseBooking._id);
      formData.append("leaseStart", leaseStart);
      formData.append("leaseEnd", leaseEnd);
      formData.append("document", leaseFile);

      await api.post("/leases", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert(
        "Lease document uploaded successfully."
      );

      // Close form
      setLeaseBooking(null);
      setLeaseStart("");
      setLeaseEnd("");
      setLeaseFile(null);

      load();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to upload lease document"
      );
    } finally {
      setLeaseUploading(false);
    }
  };
  const signLease = async (id) => {
  const confirmSign = window.confirm(
    "Are you sure you want to sign this lease?"
  );

  if (!confirmSign) return;

  try {
    await api.put(`/leases/${id}/sign`);

    alert("Lease signed successfully.");

    load();
  } catch (err) {
    alert(
      err.response?.data?.message ||
        "Failed to sign lease"
    );
  }
};

  return (
    <div className="container py-4">

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Owner Dashboard</h2>

        <Link
          to="/owner/new"
          className="btn btn-primary"
        >
          + Add Property
        </Link>
      </div>

      {/* YOUR LISTINGS */}
      <h5>Your Listings</h5>

      <div className="table-responsive">
        <table className="table table-sm table-bordered align-middle">

          <thead>
            <tr>
              <th>Title</th>
              <th>City</th>
              <th>Price</th>
              <th>Status</th>
              <th>Available</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {properties.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="text-center text-muted"
                >
                  No properties found.
                </td>
              </tr>
            ) : (

              properties.map((p) => (

                <tr key={p._id}>

                  <td>
                    <Link
                      to={`/properties/${p._id}`}
                    >
                      {p.title}
                    </Link>
                  </td>

                  <td>
                    {p.address?.city}
                  </td>

                  <td>
                    ₹{p.price}
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        statusBadge[
                          p.verification?.status
                        ]
                      }`}
                    >
                      {p.verification?.status}
                    </span>
                  </td>

                  <td>
                    {p.availability?.isAvailable
                      ? "Yes"
                      : "No"}
                  </td>

                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        deleteProperty(
                          p._id,
                          p.title
                        )
                      }
                    >
                      Delete
                    </button>
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>
      </div>

      {/* BOOKING REQUESTS */}
<h5 className="mt-4">
  Booking Requests
</h5>

<div className="table-responsive">
  <table className="table table-bordered align-middle">

    <thead>
      <tr>
        <th>Property</th>
        <th>Tenant</th>
        <th>Type</th>
        <th>Date</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    </thead>

    <tbody>

      {bookings.length === 0 ? (
        <tr>
          <td
            colSpan="6"
            className="text-center text-muted"
          >
            No booking requests found.
          </td>
        </tr>
      ) : (

        bookings.map((b) => (

          <tr key={b._id}>

            <td>
              {b.property?.title || "Property"}
            </td>

            <td>
              {b.tenant?.name || "Tenant"}
              <br />
              <small className="text-muted">
                {b.tenant?.email}
              </small>
            </td>

            <td>
              {b.type === "lease"
                ? "Lease"
                : "Viewing"}
            </td>

            <td>
              {b.requestedDate
                ? new Date(
                    b.requestedDate
                  ).toLocaleDateString()
                : "-"}
            </td>

            <td>
              <span
                className={`badge ${
                  b.status === "pending"
                    ? "bg-warning text-dark"
                    : b.status === "approved"
                    ? "bg-success"
                    : b.status === "rejected"
                    ? "bg-danger"
                    : "bg-secondary"
                }`}
              >
                {b.status}
              </span>
            </td>

            <td>

              {b.status === "pending" && (
                <>
                  <button
                    className="btn btn-sm btn-success me-2"
                    onClick={() =>
                      respond(
                        b._id,
                        "approved"
                      )
                    }
                  >
                    Approve
                  </button>

                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() =>
                      respond(
                        b._id,
                        "rejected"
                      )
                    }
                  >
                    Reject
                  </button>
                </>
              )}

              {b.status === "approved" &&
                b.type === "lease" && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() =>
                      openLeaseForm(b)
                    }
                  >
                    Upload Lease
                  </button>
                )}

              {b.status === "approved" &&
                b.type !== "lease" && (
                  <span className="text-success">
                    Approved
                  </span>
                )}

              {b.status === "rejected" && (
                <span className="text-danger">
                  Rejected
                </span>
              )}

            </td>

          </tr>

        ))

      )}

    </tbody>

  </table>
</div>

      {/* ... your existing booking table ... */}


      {/* LEASE MANAGEMENT */}
      <h5 className="mt-4">
        Lease Management
      </h5>

      {leases.length === 0 ? (
        <p className="text-muted">
          No lease documents available yet.
        </p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">

            <thead>
              <tr>
                <th>Property</th>
                <th>Tenant</th>
                <th>Lease Period</th>
                <th>Tenant Signature</th>
                <th>Owner Signature</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {leases.map((lease) => (
                <tr key={lease._id}>

                  <td>
                    {lease.property?.title || "Rental Property"}
                  </td>

                  <td>
                    Tenant
                  </td>

                  <td>
                    {lease.leaseStart
                      ? new Date(lease.leaseStart).toLocaleDateString()
                      : "-"}
                    {" to "}
                    {lease.leaseEnd
                      ? new Date(lease.leaseEnd).toLocaleDateString()
                      : "-"}
                  </td>

                  <td>
                    {lease.signatures?.tenantSigned ? (
                      <span className="text-success">✓ Signed</span>
                    ) : (
                      <span className="text-danger">Not Signed</span>
                    )}
                  </td>

                  <td>
                    {lease.signatures?.ownerSigned ? (
                      <span className="text-success">✓ Signed</span>
                    ) : (
                      <span className="text-danger">Not Signed</span>
                    )}
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        lease.status === "active"
                          ? "bg-success"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {lease.status}
                    </span>
                  </td>

                  <td>
                    {lease.documentUrl && (
                      <a
                        href={lease.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-primary me-1"
                      >
                        View Lease
                      </a>
                    )}

                    {!lease.signatures?.ownerSigned &&
                      lease.status !== "active" && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => signLease(lease._id)}
                        >
                          Sign Lease
                        </button>
                      )}

                    {lease.status === "active" && (
                      <span className="badge bg-success">
                        ✓ Lease Active
                      </span>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      {/* LEASE UPLOAD FORM */}
      {leaseBooking && (
        <div className="card mt-4 shadow-sm">

          <div className="card-header">
            <h5 className="mb-0">
              Upload Lease Document
            </h5>
          </div>

          <div className="card-body">

            <p>
              <strong>Property:</strong>{" "}
              {leaseBooking.property?.title}
            </p>

            <p>
              <strong>Tenant:</strong>{" "}
              {leaseBooking.tenant?.name} (
              {leaseBooking.tenant?.email})
            </p>

            <form onSubmit={uploadLease}>

              {/* LEASE START */}
              <div className="mb-3">

                <label className="form-label">
                  Lease Start Date
                </label>

                <input
                  type="date"
                  className="form-control"
                  value={leaseStart}
                  onChange={(e) =>
                    setLeaseStart(e.target.value)
                  }
                  required
                />

              </div>

              {/* LEASE END */}
              <div className="mb-3">

                <label className="form-label">
                  Lease End Date
                </label>

                <input
                  type="date"
                  className="form-control"
                  value={leaseEnd}
                  onChange={(e) =>
                    setLeaseEnd(e.target.value)
                  }
                  required
                />

              </div>

              {/* DOCUMENT */}
              <div className="mb-3">

                <label className="form-label">
                  Lease Document
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    setLeaseFile(
                      e.target.files[0]
                    )
                  }
                  required
                />

                <small className="text-muted">
                  Example: 3BHK_Lease_Agreement.pdf
                </small>

              </div>

              {/* BUTTONS */}
              <button
                type="submit"
                className="btn btn-success me-2"
                disabled={leaseUploading}
              >
                {leaseUploading
                  ? "Uploading..."
                  : "Upload Lease"}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  setLeaseBooking(null)
                }
              >
                Cancel
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}