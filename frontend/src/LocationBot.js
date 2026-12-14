
import React, { useState } from "react";
import "./LocationBot.css";
function LocationBot() {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkLocation = async (e) => {
    e.preventDefault();

    if (!address.trim()) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {

const response = await fetch(
  `http://localhost:5000/api/properties/location-search?city=${encodeURIComponent(address)}`
);

const data = await response.json();
setResult(data);

    } catch (error) {
      setResult({
        found: false,
        message: "Unable to check the location. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="location-bot">
      <h2> AI Location Assistant</h2>

      <p>
        Enter a city name to search your rental listings.
      </p>

      <form onSubmit={checkLocation}>
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="e.g. Madurai"
        />

        <button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Check Location"}
        </button>
      </form>

      {result && (
        <div className="location-result">
          <h3>
            {result.found
              ? "Properties Found"
              : "No Matching Properties"}
          </h3>

          <p>{result.message}</p>

          {result.properties?.map((property) => (
            <div key={property._id} className="property-result">
              <h4>{property.title}</h4>
              <p>City: {property.address?.city}</p>
              <p>Rent: ₹{property.price} / month</p>
              <p>Type: {property.propertyType}</p>
              <p>Bedrooms: {property.bedrooms}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LocationBot;