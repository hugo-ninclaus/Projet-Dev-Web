import { useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import EquipmentImage from "../components/EquipmentImage";
import { formatPrice } from "./Catalog";

export default function ReservationForm({ equipment, onDone }) {
    const today = new Date().toISOString().slice(0, 10);
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);
    const [comment, setComment] = useState("");
    const [errors, setErrors] = useState({});

    if (!equipment) return <p>Choisissez d&apos;abord un matériel dans le catalogue.</p>;

    // Nombre de jours (le jour de début et le jour de fin comptent) et prix total
    const nbDays = Math.max(1, (new Date(endDate) - new Date(startDate)) / (24 * 60 * 60 * 1000) + 1);
    const total = nbDays * equipment.dailyPrice;

    function handleSubmit(event) {
        event.preventDefault();
        apiFetch("/reservations", {
            method: "POST",
            body: JSON.stringify({
                equipmentId: equipment.id,
                startDate,
                endDate,
                comment
            })
        })
            .then(response => {
                if (response.ok) {
                    onDone();
                } else {
                    response.json().then(data => setErrors(data));
                }
            });
    }

    return <form className="card auth-card" onSubmit={handleSubmit}>
        <div>
            <h2>Réserver</h2>
            <p className="subtitle">{equipment.name} · {equipment.Category?.name}</p>
        </div>
        <EquipmentImage className="image-preview" image={equipment.image} alt={equipment.name} />
        <label>Du</label>
        <input type="date" value={startDate} min={today} onChange={(event) => setStartDate(event.currentTarget.value)} />
        {errors.startDate && <p className="error">{errors.startDate.join(", ")}</p>}
        <label>Au</label>
        <input type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.currentTarget.value)} />
        {errors.endDate && <p className="error">{errors.endDate.join(", ")}</p>}
        <p className="reservation-total">
            {nbDays} jour(s) x {formatPrice(equipment.dailyPrice)} = <strong>{formatPrice(total)}</strong>
        </p>
        <textarea placeholder="Commentaire (optionnel)" value={comment} onChange={(event) => setComment(event.currentTarget.value)} />
        {errors.message && <p className="error">{errors.message}</p>}
        <Button content="Valider la réservation" className="primary" />
    </form>
}
