import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function PropertyDetail() {
  const { id } = useParams();
  const { firebaseUser } = useAuth();

  const [property, setProperty] = useState(null);
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [requestType, setRequestType] = useState("viewing");
  const [status, setStatus] = useState("");

  useEffect(() => {
    api.get(`/properties/${id}`).then((res) => setProperty(res.data));
  }, [id]);

  const submitRequest = async (e) => {
    e.preventDefault();
    setStatus("");

    try {
      await api.post("/bookings", {
        propertyId: id,
        requestedDate: date,
        type: requestType,
        message,
      });

      if (requestType === "lease") {
        setStatus(
          "Lease request sent! The owner will review your request."
        );
      } else {
        setStatus(
          "Viewing request sent! The owner will respond soon."
        );
      }

      setDate("");
      setMessage("");
    } catch (err) {
      setStatus(
        err.response?.data?.message ||
          "Failed to send request"
      );
    }
  };

  if (!property) {
    return (
      <div className="container py-4">
        Loading...
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row">

        {/* PROPERTY DETAILS */}
        <div className="col-md-7">

          <img
            src={
              property.images?.[0] ||
              "https://placehold.co/700x400?text=No+Image"
            }
            className="img-fluid rounded mb-3"
            alt={property.title}
          />

          <h2>{property.title}</h2>

          <p className="text-muted">
            {property.address?.line1},{" "}
            {property.address?.city},{" "}
            {property.address?.state}
          </p>

          <h4 className="text-primary">
            ₹{property.price?.toLocaleString()} / month
          </h4>

          <p>{property.description}</p>

          <ul className="list-inline">
            <li className="list-inline-item badge bg-secondary">
              {property.bedrooms} BHK
            </li>

            <li className="list-inline-item badge bg-secondary">
              {property.bathrooms} Bath
            </li>

            <li className="list-inline-item badge bg-secondary">
              {property.areaSqft} sqft
            </li>

            <li className="list-inline-item badge bg-secondary">
              {property.propertyType}
            </li>
          </ul>

          <div className="mb-3">
            {property.amenities?.map((a) => (
              <span
                key={a}
                className="badge bg-light text-dark border me-1"
              >
                {a}
              </span>
            ))}
          </div>

          <p className="small text-muted">
            Listed by {property.owner?.name}
          </p>

        </div>

        {/* BOOKING / LEASE REQUEST */}
        <div className="col-md-5">

          <div className="card p-3">

            <h5>Request Property</h5>

            {!firebaseUser ? (
              <p className="text-muted">
                Please log in to request a viewing or lease.
              </p>
            ) : (

              <form onSubmit={submitRequest}>

                {/* REQUEST TYPE */}
                <div className="mb-3">

                  <label className="form-label">
                    Request Type
                  </label>

                  <select
                    className="form-select"
                    value={requestType}
                    onChange={(e) =>
                      setRequestType(e.target.value)
                    }
                  >
                    <option value="viewing">
                      Viewing
                    </option>

                    <option value="lease">
                      Lease
                    </option>
                  </select>

                </div>

                {/* DATE */}
                <div className="mb-3">

                  <label className="form-label">
                    Preferred date
                  </label>

                  <input
                    type="date"
                    className="form-control"
                    value={date}
                    onChange={(e) =>
                      setDate(e.target.value)
                    }
                    required
                  />

                </div>

                {/* MESSAGE */}
                <div className="mb-3">

                  <label className="form-label">
                    Message (optional)
                  </label>

                  <textarea
                    className="form-control"
                    rows={3}
                    value={message}
                    onChange={(e) =>
                      setMessage(e.target.value)
                    }
                  />

                </div>

                {/* SUBMIT */}
                <button
                  className="btn btn-primary w-100"
                  type="submit"
                >
                  {requestType === "lease"
                    ? "Request Lease"
                    : "Request Viewing"}
                </button>

              </form>
            )}

            {status && (
              <div className="alert alert-info mt-3">
                {status}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}