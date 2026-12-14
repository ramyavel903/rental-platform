import { Link } from "react-router-dom";

export default function PropertyCard({ property }) {
  const img = property.images?.[0] || "https://placehold.co/400x250?text=No+Image";
  return (
    <div className="col-md-4 mb-4">
      <div className="card h-100 shadow-sm">
        <img src={img} className="card-img-top" alt={property.title} style={{ height: 200, objectFit: "cover" }} />
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{property.title}</h5>
          <p className="card-text text-muted mb-1">{property.address?.city}</p>
          <p className="card-text fw-bold mb-2">₹{property.price?.toLocaleString()} / month</p>
          <p className="card-text small text-secondary">
            {property.bedrooms} BHK • {property.propertyType}
          </p>
          <Link to={`/properties/${property._id}`} className="btn btn-primary mt-auto">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
