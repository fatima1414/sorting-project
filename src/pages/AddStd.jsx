import axios from "axios";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

const API = "https://68be829f9c70953d96ec8200.mockapi.io/api/urban-garden";

export default function AddStd() {
  const { id } = useParams();
  const { register, handleSubmit, reset } = useForm();
  const navigate = useNavigate();

  // Fetch data for editing
  useEffect(() => {
    if (id) {
      axios.get(`${API}/${id}`)
        .then(res => {
          reset({
            plantName: res.data.plantName,
            growthHeight: res.data.growthHeight,
            potSize: res.data.potSize,
            image: res.data.image,
            careInstructions: res.data.careInstructions,
            price: res.data.price,
            discount: res.data.discount || 0,
            available: res.data.available !== false
          });
        })
        .catch(err => console.error(err));
    }
  }, [id, reset]);

  // Save or update data
  const saveData = async (data) => {
    try {
      const payload = {
        plantName: data.plantName,
        growthHeight: Number(data.growthHeight),
        potSize: Number(data.potSize),
        image: data.image,
        careInstructions: data.careInstructions,
        price: Number(data.price),
        discount: Number(data.discount) || 0,
        available: data.available === "true" || data.available === true
      };

      if (id) {
        await axios.put(`${API}/${id}`, payload);
        alert("Plant details updated");
      } else {
        await axios.post(API, payload);
        alert("New plant added");
        reset();
      }
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Error saving data");
    }
  };

  return (
    <div className="col-lg-8 mx-auto my-5 p-5 shadow rounded bg-light">
      <h2 className="mb-4">{id ? "Edit Plant" : "Add New Plant"}</h2>
      <form onSubmit={handleSubmit(saveData)}>
        <div className="mb-3">
          <label className="form-label">Plant Name</label>
          <input className="form-control" {...register("plantName", { required: true })} />
        </div>

        <div className="row">
          <div className="col mb-3">
            <label className="form-label">Growth Height (cm)</label>
            <input className="form-control" type="number" {...register("growthHeight", { required: true })} />
          </div>
          <div className="col mb-3">
            <label className="form-label">Pot Size (cm)</label>
            <input className="form-control" type="number" {...register("potSize", { required: true })} />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Image URL</label>
          <input className="form-control" {...register("image")} />
        </div>

        <div className="mb-3">
          <label className="form-label">Care Instructions</label>
          <textarea className="form-control" rows="3" {...register("careInstructions")} />
        </div>

        <div className="mb-3">
          <label className="form-label">Price (₹)</label>
          <input className="form-control" type="number" {...register("price", { required: true })} />
        </div>

        <div className="mb-3">
          <label className="form-label">Discount (%)</label>
          <input className="form-control" type="number" {...register("discount")} />
        </div>

        <div className="mb-3">
          <label className="form-label">Availability</label>
          <select className="form-control" {...register("available")}>
            <option value="true">In Stock</option>
            <option value="false">Out of Stock</option>
          </select>
        </div>

        <div className="mt-4">
          <button type="submit" className={`btn ${id ? "btn-warning" : "btn-success"} me-3`}>
            {id ? "Update Plant" : "Add Plant"}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}
