import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminDashboard() {
  const [pending, setPending] = useState([]);
  const [allListings, setAllListings] = useState([]);
  const [stats, setStats] = useState(null);

  const load = async () => {
    try {
      const [p, all, s] = await Promise.all([
        api.get("/admin/listings/pending"),
        api.get("/admin/listings"),
        api.get("/admin/dashboard"),
      ]);

      setPending(p.data);
      setAllListings(all.data);
      setStats(s.data);
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // -----------------------------------------
  // VERIFY / REJECT PROPERTY
  // -----------------------------------------
  const verify = async (id, decision) => {
    try {
      const rejectionReason =
        decision === "rejected"
          ? prompt("Reason for rejection:") || ""
          : undefined;

      await api.put(`/admin/listings/${id}/verify`, {
        decision,
        rejectionReason,
      });

      load();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update listing"
      );
    }
  };

  // -----------------------------------------
  // DELETE PROPERTY
  // -----------------------------------------
  const deleteProperty = async (id, title) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${title}"?`
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/listings/${id}`);

      alert("Property deleted successfully.");

      load();
    } catch (err) {
      alert(
        "Delete failed:\n" +
          (err.response?.data?.message || err.message)
      );

      console.error("DELETE ERROR:", err);
    }
  };

  // -----------------------------------------
  // OPEN DOCUMENT
  // -----------------------------------------
  const openDocument = (url) => {
    if (!url) {
      alert("Document has not been uploaded.");
      return;
    }

    window.open(url, "_blank");
  };

  return (
    <div className="container py-4">

      <h2 className="mb-3">
        Admin Dashboard
      </h2>

      {/* ========================================= */}
      {/* DASHBOARD STATISTICS */}
      {/* ========================================= */}

      {stats && (
        <div className="row mb-4 text-center">

          <div className="col">
            <div className="card p-3">
              <h4>{stats.totalListings}</h4>

              <small className="text-muted">
                Total Listings
              </small>
            </div>
          </div>

          <div className="col">
            <div className="card p-3">
              <h4>{stats.verified}</h4>

              <small className="text-muted">
                Verified
              </small>
            </div>
          </div>

          <div className="col">
            <div className="card p-3">
              <h4>{stats.pending}</h4>

              <small className="text-muted">
                Pending
              </small>
            </div>
          </div>

          <div className="col">
            <div className="card p-3">
              <h4>{stats.occupancyRate}%</h4>

              <small className="text-muted">
                Occupancy Rate
              </small>
            </div>
          </div>

          <div className="col">
            <div className="card p-3">
              <h4>{stats.totalBookings}</h4>

              <small className="text-muted">
                Total Bookings
              </small>
            </div>
          </div>

        </div>
      )}

      {/* ========================================= */}
      {/* AVERAGE PRICE */}
      {/* ========================================= */}

      {stats?.priceTrendsByCity?.length > 0 && (
        <>
          <h5>
            Average Price by City
          </h5>

          <table className="table table-sm mb-4">

            <thead>
              <tr>
                <th>City</th>
                <th>Listings</th>
                <th>Avg Price (₹)</th>
              </tr>
            </thead>

            <tbody>

              {stats.priceTrendsByCity.map((c) => (
                <tr key={c._id}>

                  <td>
                    {c._id || "—"}
                  </td>

                  <td>
                    {c.listings}
                  </td>

                  <td>
                    {Math.round(c.avgPrice)}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>
        </>
      )}

      {/* ========================================= */}
      {/* PENDING LISTINGS */}
      {/* ========================================= */}

      <h5>
        Listings Pending Verification
      </h5>

      {pending.length === 0 ? (

        <p className="text-muted">
          Nothing to review right now.
        </p>

      ) : (

        <div className="table-responsive">

          <table className="table table-bordered table-sm align-middle">

            <thead>

              <tr>
                <th>Property</th>
                <th>Owner</th>
                <th>Location</th>
                <th>Legal Details</th>
                <th>Documents</th>
                <th>Action</th>
              </tr>

            </thead>

            <tbody>

              {pending.map((p) => (

                <tr key={p._id}>

                  {/* PROPERTY */}

                  <td>
                    <strong>
                      {p.title}
                    </strong>

                    <br />

                    <small className="text-muted">
                      {p.propertyType}
                    </small>

                    <br />

                    ₹{p.price}
                  </td>

                  {/* OWNER */}

                  <td>

                    <strong>
                      {p.ownerVerification?.ownerName ||
                        p.owner?.name ||
                        "—"}
                    </strong>

                    <br />

                    <small>
                      {p.owner?.email || ""}
                    </small>

                  </td>

                  {/* LOCATION */}

                  <td>

                    {p.address?.line1 && (
                      <>
                        {p.address.line1}
                        <br />
                      </>
                    )}

                    {p.address?.city}

                    {p.address?.state && (
                      <>
                        <br />
                        {p.address.state}
                      </>
                    )}

                    {p.address?.pincode && (
                      <>
                        <br />
                        {p.address.pincode}
                      </>
                    )}

                  </td>

                  {/* LEGAL DETAILS */}

                  <td>

                    <strong>
                      Government ID
                    </strong>

                    <br />

                    {p.ownerVerification
                      ?.governmentIdType ||
                      "Not provided"}

                    <br />

                    <small>
                      {p.ownerVerification
                        ?.governmentIdNumber ||
                        "No ID number"}
                    </small>

                    <hr className="my-2" />

                    <strong>
                      Property Document
                    </strong>

                    <br />

                    {p.ownerVerification
                      ?.propertyDocumentType ||
                      "Not provided"}

                    <br />

                    <small>
                      {p.ownerVerification
                        ?.propertyDocumentNumber ||
                        "No document number"}
                    </small>

                  </td>

                  {/* DOCUMENTS */}

                  <td>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary mb-2 w-100"
                      onClick={() =>
                        openDocument(
                          p.ownerVerification
                            ?.governmentIdDocument
                        )
                      }
                    >
                      View Government ID
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary w-100"
                      onClick={() =>
                        openDocument(
                          p.ownerVerification
                            ?.propertyDocument
                        )
                      }
                    >
                      View Property Document
                    </button>

                  </td>

                  {/* ACTION */}

                  <td>

                    <button
                      className="btn btn-sm btn-success mb-2 w-100"
                      onClick={() =>
                        verify(
                          p._id,
                          "verified"
                        )
                      }
                    >
                      ✓ Verify
                    </button>

                    <button
                      className="btn btn-sm btn-danger w-100"
                      onClick={() =>
                        verify(
                          p._id,
                          "rejected"
                        )
                      }
                    >
                      ✕ Reject
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

      {/* ========================================= */}
      {/* ALL PROPERTIES */}
      {/* ========================================= */}

      <h5 className="mt-4">
        All Properties
      </h5>

      {allListings.length === 0 ? (

        <p className="text-muted">
          No properties found.
        </p>

      ) : (

        <div className="table-responsive">

          <table className="table table-bordered table-sm">

            <thead>

              <tr>
                <th>Title</th>
                <th>Owner</th>
                <th>City</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>

            </thead>

            <tbody>

              {allListings.map((p) => (

                <tr key={p._id}>

                  <td>
                    {p.title}
                  </td>

                  <td>

                    {p.owner?.name || "—"}

                    <br />

                    <small>
                      {p.owner?.email || ""}
                    </small>

                  </td>

                  <td>
                    {p.address?.city}
                  </td>

                  <td>
                    ₹{p.price}
                  </td>

                  <td>

                    <span
                      className={
                        p.verification?.status ===
                        "verified"
                          ? "badge bg-success"
                          : p.verification?.status ===
                            "pending"
                          ? "badge bg-warning text-dark"
                          : "badge bg-danger"
                      }
                    >
                      {p.verification?.status}
                    </span>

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

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
}