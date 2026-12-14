import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const initial = {
  title: "",
  description: "",
  propertyType: "apartment",
  price: "",
  bedrooms: "",
  bathrooms: "",
  areaSqft: "",
  amenities: "",
  line1: "",
  city: "",
  state: "",
  pincode: "",

  // Owner & legal verification
  ownerName: "",
  governmentIdType: "",
  governmentIdNumber: "",
  propertyDocumentType: "",
  propertyDocumentNumber: "",
};

export default function AddProperty() {
  const [form, setForm] = useState(initial);

  // Property images
  const [images, setImages] = useState([]);

  // Legal verification documents
  const [governmentIdDocument, setGovernmentIdDocument] = useState(null);
  const [propertyDocument, setPropertyDocument] = useState(null);

  const [error, setError] = useState("");

  // Location states
  const [locationSearch, setLocationSearch] = useState("");
  const [locationResults, setLocationResults] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);

  const navigate = useNavigate();

  const update = (field) => (e) => {
    setForm({
      ...form,
      [field]: e.target.value,
    });
  };

  // -----------------------------------------
  // SEARCH LOCATION
  // -----------------------------------------
  const searchLocation = async () => {
    if (!locationSearch.trim()) {
      setError("Please enter a location to search.");
      return;
    }

    setError("");
    setLocationLoading(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(
          locationSearch
        )}`,
        {
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Location search failed");
      }

      const data = await response.json();

      setLocationResults(data);

      if (data.length === 0) {
        setError("No locations found. Try another search.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to search location. Please try again.");
    } finally {
      setLocationLoading(false);
    }
  };

  // -----------------------------------------
  // SELECT LOCATION
  // -----------------------------------------
  const selectLocation = (location) => {
    const address = location.address || {};

    const houseNumber = address.house_number || "";

    const road =
      address.road ||
      address.neighbourhood ||
      address.suburb ||
      "";

    const city =
      address.city ||
      address.town ||
      address.village ||
      address.municipality ||
      "";

    const state = address.state || "";

    const pincode = address.postcode || "";

    const fullAddress = [houseNumber, road]
      .filter(Boolean)
      .join(", ");

    setForm((prev) => ({
      ...prev,
      line1: fullAddress || location.display_name,
      city: city,
      state: state,
      pincode: pincode,
    }));

    // Clear search results after selecting
    setLocationResults([]);

    setLocationSearch(location.display_name);
  };

  // -----------------------------------------
  // SUBMIT PROPERTY
  // -----------------------------------------
  const submit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      // -----------------------------------------
      // PROPERTY PAYLOAD
      // -----------------------------------------
      const payload = {
        title: form.title,
        description: form.description,
        propertyType: form.propertyType,

        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        areaSqft: Number(form.areaSqft),

        amenities: form.amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),

        address: {
          line1: form.line1,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },

        // -----------------------------------------
        // OWNER & LEGAL VERIFICATION DETAILS
        // -----------------------------------------
        ownerVerification: {
          ownerName: form.ownerName,
          governmentIdType: form.governmentIdType,
          governmentIdNumber: form.governmentIdNumber,
          propertyDocumentType: form.propertyDocumentType,
          propertyDocumentNumber: form.propertyDocumentNumber,
        },
      };

      // -----------------------------------------
      // CREATE PROPERTY
      // -----------------------------------------
      const { data: property } = await api.post(
        "/properties",
        payload
      );

      // -----------------------------------------
      // UPLOAD PROPERTY IMAGES
      // -----------------------------------------
      if (images.length > 0) {
        const fd = new FormData();

        images.forEach((img) => {
          fd.append("images", img);
        });

        await api.post(
          `/properties/${property._id}/images`,
          fd,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      // -----------------------------------------
      // UPLOAD LEGAL DOCUMENTS
      // -----------------------------------------
      if (governmentIdDocument || propertyDocument) {
        const verificationForm = new FormData();

        if (governmentIdDocument) {
          verificationForm.append(
            "governmentIdDocument",
            governmentIdDocument
          );
        }

        if (propertyDocument) {
          verificationForm.append(
            "propertyDocument",
            propertyDocument
          );
        }

        await api.post(
          `/properties/${property._id}/verification-documents`,
          verificationForm,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      alert("Property added successfully!");

      navigate("/owner");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to create listing"
      );
    }
  };

  return (
    <div className="container py-4">

      <div className="row justify-content-center">

        <div className="col-lg-8">

          <div className="card shadow-sm">

            <div className="card-body p-4">

              <h2 className="mb-4">
                Add Property
              </h2>

              {/* ERROR */}
              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              {/* -------------------------------- */}
              {/* PROPERTY TITLE */}
              {/* -------------------------------- */}

              <div className="mb-3">

                <label className="form-label">
                  Property Title
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={form.title}
                  onChange={update("title")}
                  placeholder="Example: Luxury 4BHK Villa"
                  required
                />

              </div>

              {/* -------------------------------- */}
              {/* DESCRIPTION */}
              {/* -------------------------------- */}

              <div className="mb-3">

                <label className="form-label">
                  Description
                </label>

                <textarea
                  className="form-control"
                  rows="4"
                  value={form.description}
                  onChange={update("description")}
                  placeholder="Describe your property"
                  required
                />

              </div>

              {/* -------------------------------- */}
              {/* PROPERTY TYPE */}
              {/* -------------------------------- */}

              <div className="mb-3">

                <label className="form-label">
                  Property Type
                </label>

                <select
                  className="form-select"
                  value={form.propertyType}
                  onChange={update("propertyType")}
                >

                  <option value="apartment">
                    Apartment
                  </option>

                  <option value="house">
                    House
                  </option>

                  <option value="villa">
                    Villa
                  </option>

                  <option value="studio">
                    Studio
                  </option>

                  <option value="pg">
                    PG
                  </option>

                </select>

              </div>

              {/* -------------------------------- */}
              {/* PRICE + AREA */}
              {/* -------------------------------- */}

              <div className="row">

                <div className="col-md-6 mb-3">

                  <label className="form-label">
                    Monthly Rent (₹)
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    value={form.price}
                    onChange={update("price")}
                    placeholder="25000"
                    required
                  />

                </div>

                <div className="col-md-6 mb-3">

                  <label className="form-label">
                    Area (sq.ft)
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    value={form.areaSqft}
                    onChange={update("areaSqft")}
                    placeholder="1200"
                    required
                  />

                </div>

              </div>

              {/* -------------------------------- */}
              {/* BEDROOM + BATHROOM */}
              {/* -------------------------------- */}

              <div className="row">

                <div className="col-md-6 mb-3">

                  <label className="form-label">
                    Bedrooms
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    value={form.bedrooms}
                    onChange={update("bedrooms")}
                    placeholder="2"
                    required
                  />

                </div>

                <div className="col-md-6 mb-3">

                  <label className="form-label">
                    Bathrooms
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    value={form.bathrooms}
                    onChange={update("bathrooms")}
                    placeholder="2"
                    required
                  />

                </div>

              </div>

              {/* -------------------------------- */}
              {/* AMENITIES */}
              {/* -------------------------------- */}

              <div className="mb-3">

                <label className="form-label">
                  Amenities
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={form.amenities}
                  onChange={update("amenities")}
                  placeholder="WiFi, Parking, CCTV, Security"
                />

                <small className="text-muted">
                  Separate amenities using commas.
                </small>

              </div>

              <hr />

              {/* ================================= */}
              {/* LOCATION SEARCH */}
              {/* ================================= */}

              <h5 className="mb-3">
                Property Location
              </h5>

              <label className="form-label">
                Search Location
              </label>

              <div className="input-group mb-2">

                <input
                  type="text"
                  className="form-control"
                  value={locationSearch}
                  onChange={(e) =>
                    setLocationSearch(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      searchLocation();
                    }
                  }}
                  placeholder="Search e.g. Velachery, Chennai"
                />

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={searchLocation}
                  disabled={locationLoading}
                >
                  {locationLoading
                    ? "Searching..."
                    : "🔍 Search"}
                </button>

              </div>

              <small className="text-muted">
                Search for a city, area, street or locality.
              </small>

              {/* -------------------------------- */}
              {/* SEARCH RESULTS */}
              {/* -------------------------------- */}

              {locationResults.length > 0 && (
                <div className="list-group mt-3 mb-3">

                  {locationResults.map((location) => (

                    <button
                      type="button"
                      key={location.place_id}
                      className="list-group-item list-group-item-action"
                      onClick={() =>
                        selectLocation(location)
                      }
                    >
                      {location.display_name}
                    </button>

                  ))}

                </div>
              )}

              {/* -------------------------------- */}
              {/* SELECTED ADDRESS */}
              {/* -------------------------------- */}

              <div className="mb-3">

                <label className="form-label">
                  Address
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={form.line1}
                  onChange={update("line1")}
                  placeholder="Property address"
                  required
                />

              </div>

              {/* -------------------------------- */}
              {/* CITY + STATE */}
              {/* -------------------------------- */}

              <div className="row">

                <div className="col-md-4 mb-3">

                  <label className="form-label">
                    City
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={form.city}
                    onChange={update("city")}
                    placeholder="Chennai"
                    required
                  />

                </div>

                <div className="col-md-4 mb-3">

                  <label className="form-label">
                    State
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={form.state}
                    onChange={update("state")}
                    placeholder="Tamil Nadu"
                  />

                </div>

                <div className="col-md-4 mb-3">

                  <label className="form-label">
                    Pincode
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={form.pincode}
                    onChange={update("pincode")}
                    placeholder="600001"
                  />

                </div>

              </div>

              {/* ================================= */}
              {/* OWNER & LEGAL VERIFICATION */}
              {/* ================================= */}

              <hr className="my-4" />

              <h5 className="mb-3">
                🔐 Owner & Legal Verification
              </h5>

              <div className="alert alert-info">
                <small>
                  These details are submitted to the admin
                  for property verification.
                </small>
              </div>

              {/* OWNER NAME */}

              <div className="mb-3">

                <label className="form-label">
                  Owner Name
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={form.ownerName}
                  onChange={update("ownerName")}
                  placeholder="Enter owner's legal name"
                  required
                />

              </div>

              {/* GOVERNMENT ID TYPE */}

              <div className="mb-3">

                <label className="form-label">
                  Government ID Type
                </label>

                <select
                  className="form-select"
                  value={form.governmentIdType}
                  onChange={update("governmentIdType")}
                  required
                >

                  <option value="">
                    Select ID Type
                  </option>

                  <option value="Aadhaar">
                    Aadhaar
                  </option>

                  <option value="PAN">
                    PAN
                  </option>

                  <option value="Driving License">
                    Driving License
                  </option>

                  <option value="Passport">
                    Passport
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>

              {/* GOVERNMENT ID NUMBER */}

              <div className="mb-3">

                <label className="form-label">
                  Government ID Number
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={form.governmentIdNumber}
                  onChange={update("governmentIdNumber")}
                  placeholder="Enter government ID number"
                  required
                />

              </div>

              {/* GOVERNMENT ID DOCUMENT */}

              <div className="mb-3">

                <label className="form-label">
                  Government ID Document
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    setGovernmentIdDocument(
                      e.target.files[0]
                    )
                  }
                  required
                />

                <small className="text-muted">
                  Upload a supporting identity document.
                </small>

              </div>

              {/* PROPERTY DOCUMENT TYPE */}

              <div className="mb-3">

                <label className="form-label">
                  Property Document Type
                </label>

                <select
                  className="form-select"
                  value={form.propertyDocumentType}
                  onChange={update("propertyDocumentType")}
                  required
                >

                  <option value="">
                    Select Document Type
                  </option>

                  <option value="Registered Sale Deed">
                    Registered Sale Deed
                  </option>

                  <option value="Property Tax Document">
                    Property Tax Document
                  </option>

                  <option value="Rental Authorization">
                    Rental Authorization
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>

              {/* PROPERTY DOCUMENT NUMBER */}

              <div className="mb-3">

                <label className="form-label">
                  Property / Registration Document Number
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={form.propertyDocumentNumber}
                  onChange={update("propertyDocumentNumber")}
                  placeholder="Enter document number"
                  required
                />

              </div>

              {/* PROPERTY DOCUMENT */}

              <div className="mb-3">

                <label className="form-label">
                  Ownership / Property Document
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    setPropertyDocument(
                      e.target.files[0]
                    )
                  }
                  required
                />

                <small className="text-muted">
                  Upload the relevant property ownership
                  document.
                </small>

              </div>

              {/* ================================= */}
              {/* PROPERTY IMAGES */}
              {/* ================================= */}

              <hr />

              <div className="mb-4">

                <label className="form-label">
                  Property Images
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  multiple
                  onChange={(e) =>
                    setImages(
                      Array.from(e.target.files)
                    )
                  }
                />

                <small className="text-muted">
                  You can select multiple images.
                </small>

              </div>

              {/* ================================= */}
              {/* SUBMIT */}
              {/* ================================= */}

              <button
                type="submit"
                className="btn btn-success w-100"
                onClick={submit}
              >
                Add Property
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}