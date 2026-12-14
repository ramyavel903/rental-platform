import { useEffect, useState } from "react";
import api from "../api/axios";
import PropertyCard from "../components/PropertyCard";
import SearchFilter from "../components/SearchFilter";

export default function PropertyList() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async (filters = {}) => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const { data } = await api.get("/properties", { params });
    setProperties(data.properties);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container py-4">
      <h2 className="mb-3">Browse Properties</h2>
      <SearchFilter onSearch={load} />
      {loading ? (
        <p>Loading...</p>
      ) : properties.length === 0 ? (
        <p className="text-muted">No properties match your search.</p>
      ) : (
        <div className="row">
          {properties.map((p) => (
            <PropertyCard key={p._id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
