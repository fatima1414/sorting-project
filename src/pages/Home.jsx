import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { NavLink } from "react-router-dom";
import ViewLayout from "./ViewLayout";

const API = "https://68be829f9c70953d96ec8200.mockapi.io/api/urban-garden";

export default function Home() {
  const [plants, setPlants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState(""); // all/in-stock/out-of-stock
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [showModal, setShowModal] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState(null);

  useEffect(() => {
    axios.get(API)
      .then(res => setPlants(res.data))
      .catch(err => console.error(err));
  }, []);

  const finalPrice = (price, discount) =>
    discount && discount > 0 ? Math.round(price - (price * discount) / 100) : price;

  // ===== Derived List with Filtering & Sorting =====
  const filteredAndSorted = useMemo(() => {
    let data = plants;

    // 1️⃣ Filter by search
    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      data = data.filter((p) => p.plantName.toLowerCase().includes(lower));
    }

    // 2️⃣ Filter by availability
    if (availabilityFilter) {
      data = data.filter((p) =>
        availabilityFilter === "in-stock" ? p.available === true : p.available === false
      );
    }

    // 3️⃣ Sorting
    if (sortConfig.key) {
      data = [...data].sort((a, b) => {
        const key = sortConfig.key;
        const dir = sortConfig.direction === "asc" ? 1 : -1;

        if (key === "finalPrice") {
          return (finalPrice(a.price, a.discount || 0) - finalPrice(b.price, b.discount || 0)) * dir;
        }

        const aVal = a[key];
        const bVal = b[key];
        if (typeof aVal === "string")
          return aVal.localeCompare(bVal, undefined, { sensitivity: "base" }) * dir;
        return (aVal - bVal) * dir;
      });
    }

    return data;
  }, [plants, searchTerm, availabilityFilter, sortConfig]);

  // ===== Handlers =====
  const removePlant = async (id) => {
    if (window.confirm("Delete this plant?")) {
      await axios.delete(`${API}/${id}`);
      setPlants((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const openModal = (plant) => {
    setSelectedPlant(plant);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPlant(null);
  };

  // ===== UI =====
  return (
    <div className="container my-5">
      {/* Header + Filters */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
        <h1 className="fw-bold text-success">Urban Garden Marketplace</h1>

        <div className="d-flex flex-wrap gap-2">
          <input
            type="text"
            className="form-control shadow-sm"
            placeholder="Search by plant name…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ minWidth: 220 }}
          />

          <select
            className="form-select shadow-sm"
            style={{ minWidth: 150 }}
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="in-stock">In Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>

          <select
            className="form-select shadow-sm"
            style={{ minWidth: 150 }}
            value={sortConfig.key ? `${sortConfig.key}-${sortConfig.direction}` : ""}
            onChange={(e) => {
              const [key, dir] = e.target.value.split("-");
              if (key) setSortConfig({ key, direction: dir });
              else setSortConfig({ key: null, direction: null });
            }}
          >
            <option value="">Sort by…</option>
            <option value="plantName-asc">Name ↑</option>
            <option value="plantName-desc">Name ↓</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
            <option value="discount-asc">Discount ↑</option>
            <option value="discount-desc">Discount ↓</option>
            <option value="finalPrice-asc">Final Price ↑</option>
            <option value="finalPrice-desc">Final Price ↓</option>
          </select>

          <NavLink to="/add-std" className="btn btn-success shadow-sm">+ Add Plant</NavLink>
        </div>
      </div>

      {/* Grid */}
      {filteredAndSorted.length === 0 && (
        <p className="text-center text-muted fs-5">No plants match your search.</p>
      )}

      <div className="row g-4">
        {filteredAndSorted.map((p) => {
          const fPrice = finalPrice(p.price, p.discount || 0);
          const outOfStock = p.available === false;

          return (
            <div key={p.id} className="col-sm-6 col-md-4 col-lg-3">
              <div className="card h-100 shadow-sm border-0 rounded-4">
                {p.image ? (
                  <img src={p.image} alt={p.plantName} className="card-img-top rounded-top-4" style={{ height: 180, objectFit: "cover" }} />
                ) : (
                  <div className="d-flex justify-content-center align-items-center bg-light rounded-top-4" style={{ height: 180 }}>
                    <span className="text-muted">No Image</span>
                  </div>
                )}

                <div className="card-body d-flex flex-column">
                  <h5 className="card-title text-capitalize fw-semibold mb-1">{p.plantName}</h5>
                  <p className="text-muted small mb-2">Height: {p.growthHeight} cm • Pot: {p.potSize} cm</p>

                  <div className="mb-2">
                    {p.discount > 0 && <span className="badge bg-danger me-2">-{p.discount}%</span>}
                    <span className={`fw-bold ${p.discount > 0 ? "text-decoration-line-through text-muted" : ""}`}>₹{p.price}</span>
                    {p.discount > 0 && <span className="fw-bold text-success ms-2">₹{fPrice}</span>}
                  </div>

                  <span className={`badge ${outOfStock ? "bg-danger" : "bg-success"} mb-3`}>
                    {outOfStock ? "Out of Stock" : "In Stock"}
                  </span>

                  <div className="mt-auto d-flex justify-content-between gap-2">
                    <button onClick={() => openModal(p)} className="btn btn-sm btn-outline-success flex-fill"><FaEye /></button>
                    <NavLink to={`/update-std/${p.id}`} className="btn btn-sm btn-outline-warning flex-fill"><FaPencil /></NavLink>
                    <button onClick={() => removePlant(p.id)} className="btn btn-sm btn-outline-danger flex-fill"><FaTrash /></button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }} onClick={closeModal}>
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{selectedPlant?.plantName}</h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <div className="modal-body">
                <ViewLayout room={selectedPlant} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
