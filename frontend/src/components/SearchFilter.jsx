import { useState } from "react";

export default function SearchFilter({ onSearch }) {
  const [filters, setFilters] = useState({
    q: "",
    city: "",
    minPrice: "",
    maxPrice: "",
    propertyType: "",
    bedrooms: "",
  });

  const update = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    onSearch(filters);
  };

  return (
    <form className="row g-2 bg-light p-3 rounded mb-4" onSubmit={submit}>
      <div className="col-md-3">
        <input className="form-control" placeholder="Search keyword" value={filters.q} onChange={update("q")} />
      </div>
      <div className="col-md-2">
        <input className="form-control" placeholder="City" value={filters.city} onChange={update("city")} />
      </div>
      <div className="col-md-2">
        <select className="form-select" value={filters.propertyType} onChange={update("propertyType")}>
          <option value="">Any type</option>
          <option value="apartment">Apartment</option>
          <option value="house">House</option>
          <option value="villa">Villa</option>
          <option value="studio">Studio</option>
          <option value="pg">PG</option>
        </select>
      </div>
      <div className="col-md-2">
        <input type="number" className="form-control" placeholder="Min ₹" value={filters.minPrice} onChange={update("minPrice")} />
      </div>
      <div className="col-md-2">
        <input type="number" className="form-control" placeholder="Max ₹" value={filters.maxPrice} onChange={update("maxPrice")} />
      </div>
      <div className="col-md-1 d-grid">
        <button className="btn btn-primary" type="submit">Go</button>
      </div>
    </form>
  );
}
