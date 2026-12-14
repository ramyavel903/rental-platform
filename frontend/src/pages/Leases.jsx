import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Leases() {
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLeases = async () => {
    try {
      const { data } = await api.get("/leases/mine");
      setLeases(data);
    } catch (err) {
      console.error("Failed to load leases:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeases();
  }, []);

  const signLease = async (id) => {
    const confirmSign = window.confirm(
      "Are you sure you want to sign this lease?"
    );

    if (!confirmSign) return;

    try {
      await api.put(`/leases/${id}/sign`);

      alert("Lease signed successfully.");

      loadLeases();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to sign lease"
      );
    }
  };

  if (loading) {
    return (
      <div className="container py-4">
        Loading leases...
      </div>
    );
  }

  return (
    <div className="container py-4">

      <h2 className="mb-4">My Leases</h2>

      {leases.length === 0 ? (
        <div className="alert alert-info">
          No lease documents available yet.
        </div>
      ) : (
        <div className="row">

          {leases.map((lease) => (

            <div
              className="col-md-8 mb-3"
              key={lease._id}
            >

              <div className="card shadow-sm">

                <div className="card-body">

                  <h5 className="card-title">
                    {lease.property?.title ||
                      "Rental Property"}
                  </h5>

                  <p className="mb-2">
                    <strong>Lease Start:</strong>{" "}
                    {lease.leaseStart
                      ? new Date(
                          lease.leaseStart
                        ).toLocaleDateString()
                      : "-"}
                  </p>

                  <p className="mb-2">
                    <strong>Lease End:</strong>{" "}
                    {lease.leaseEnd
                      ? new Date(
                          lease.leaseEnd
                        ).toLocaleDateString()
                      : "-"}
                  </p>

                  <p className="mb-3">
                    <strong>Status:</strong>{" "}
                    <span
                      className={`badge ${
                        lease.status === "active"
                          ? "bg-success"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {lease.status}
                    </span>
                  </p>

                  <div className="mb-3">

                    <strong>Tenant Signature:</strong>{" "}

                    {lease.signatures?.tenantSigned ? (
                      <span className="text-success">
                        ✓ Signed
                      </span>
                    ) : (
                      <span className="text-danger">
                        Not Signed
                      </span>
                    )}

                    <br />

                    <strong>Owner Signature:</strong>{" "}

                    {lease.signatures?.ownerSigned ? (
                      <span className="text-success">
                        ✓ Signed
                      </span>
                    ) : (
                      <span className="text-danger">
                        Not Signed
                      </span>
                    )}

                  </div>

                  {/* VIEW PDF */}

                  {lease.documentUrl && (
                    <a
                      href={lease.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary me-2"
                    >
                      View Lease
                    </a>
                  )}

                  {/* SIGN LEASE */}

                  {!lease.signatures?.tenantSigned &&
                    lease.status !== "active" && (
                      <button
                        className="btn btn-success"
                        onClick={() =>
                          signLease(lease._id)
                        }
                      >
                        Sign Lease
                      </button>
                    )}

                  {/* ACTIVE */}

                  {lease.status === "active" && (
                    <span className="badge bg-success p-2">
                      ✓ Lease Active
                    </span>
                  )}

                </div>

              </div>

            </div>

          ))}

        </div>
      )}

    </div>
  );
}