import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import EquipmentImage from "../components/EquipmentImage";
import { STATUS_LABELS, STATUS_COLORS, formatPrice } from "./Catalog";

// Fenêtre de détail d'un matériel : photo, descriptif, prix et réservation directe
export default function EquipmentDetails({ equipment, user, onClose }) {
    const today = new Date().toISOString().slice(0, 10);
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);

    // Échap ferme la fenêtre, et on bloque le défilement de la page derrière
    useEffect(() => {
        function handleKey(event) {
            if (event.key === "Escape") onClose();
        }
        document.addEventListener("keydown", handleKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handleKey);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    // Nombre de jours (le premier et le dernier jour comptent) et prix total
    const nbDays = Math.max(1, (new Date(endDate) - new Date(startDate)) / (24 * 60 * 60 * 1000) + 1);
    const total = nbDays * equipment.dailyPrice;

    function handleReserve(event) {
        event.preventDefault();
        apiFetch("/reservations", {
            method: "POST",
            body: JSON.stringify({ equipmentId: equipment.id, startDate, endDate, comment })
        })
            .then(response => {
                if (response.ok) {
                    setDone(true);
                    return;
                }
                // 409 => { message }, 422 => { startDate: [...] } ou { endDate: [...] }
                response.json().then(data => {
                    const messages = data.message ? [data.message] : Object.values(data).flat();
                    setError(messages.join(", "));
                });
            });
    }

    function renderBooking() {
        if (done) {
            return <div className="details-success">
                <strong>Demande envoyée !</strong>
                <p>Votre réservation du {new Date(startDate).toLocaleDateString("fr-FR")} au {new Date(endDate).toLocaleDateString("fr-FR")} est en attente de validation. Retrouvez-la dans « Mes réservations ».</p>
                <Button content="Fermer" onClick={onClose} />
            </div>
        }
        if (equipment.status !== "AVAILABLE") {
            return <p className="details-info">Ce matériel est indisponible pour le moment.</p>;
        }
        if (!user) {
            return <p className="details-info">Connectez-vous pour réserver ce matériel.</p>;
        }
        return <form className="details-form" onSubmit={handleReserve}>
            <div className="details-dates">
                <label>
                    Du
                    <input type="date" value={startDate} min={today} onChange={(event) => setStartDate(event.currentTarget.value)} />
                </label>
                <label>
                    Au
                    <input type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.currentTarget.value)} />
                </label>
            </div>
            <textarea placeholder="Un message pour notre équipe ? (optionnel)" value={comment} onChange={(event) => setComment(event.currentTarget.value)} />
            <div className="details-total">
                <span>{formatPrice(equipment.dailyPrice)} x {nbDays} jour(s)</span>
                <strong>{formatPrice(total)}</strong>
            </div>
            {error && <p className="error">{error}</p>}
            <Button content="Réserver" className="primary details-button" />
        </form>
    }

    return <div className="modal-backdrop" onClick={onClose}>
        <div className="details" onClick={(event) => event.stopPropagation()}>
            <button className="details-close" onClick={onClose} aria-label="Fermer">×</button>
            <div className="details-image">
                <EquipmentImage image={equipment.image} alt={equipment.name} />
            </div>
            <div className="details-body">
                <span className="product-brand">{equipment.brand} · {equipment.Category?.name}</span>
                <h2>{equipment.name}</h2>
                <span className={"badge " + STATUS_COLORS[equipment.status]}>{STATUS_LABELS[equipment.status]}</span>
                <p className="details-description">{equipment.description}</p>
                <ul className="details-perks">
                    <li>Vérifié et calibré avant chaque location</li>
                    <li>Retrait possible le jour même</li>
                    <li>Annulation gratuite avant le début de la location</li>
                </ul>
                <div className="details-booking">
                    <p className="product-price">{formatPrice(equipment.dailyPrice)} <span>/ jour</span></p>
                    {renderBooking()}
                </div>
            </div>
        </div>
    </div>
}
