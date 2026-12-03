import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";

const CONDITION_LABELS = {
    GOOD: "Bon état",
    DAMAGED: "Abîmé",
    BROKEN: "Cassé"
};

// Suivi d'usage d'une réservation : historique + enregistrer sortie / retour
export default function UsagePanel({ reservation, onClose, onChange }) {
    const [usages, setUsages] = useState([]);
    const [condition, setCondition] = useState("GOOD");
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");

    function loadUsages() {
        apiFetch("/reservations/" + reservation.id + "/usages")
            .then(response => response.json())
            .then(data => setUsages(data));
    }

    useEffect(() => {
        loadUsages();
    }, [reservation.id]);

    function addUsage(type) {
        apiFetch("/reservations/" + reservation.id + "/usages", {
            method: "POST",
            body: JSON.stringify({ type, condition, comment })
        })
            .then(response => {
                if (response.ok) {
                    setError("");
                    setComment("");
                    loadUsages();
                    onChange();
                } else {
                    response.json().then(data => setError(data.message));
                }
            });
    }

    return <div className="card usage-panel">
        <h3>Suivi : {reservation.Equipment?.name}</h3>
        <p className="subtitle">Réservé par {reservation.User?.username}, du {new Date(reservation.startDate).toLocaleDateString("fr-FR")} au {new Date(reservation.endDate).toLocaleDateString("fr-FR")}</p>
        <ul className="usage-list">
            {usages.length === 0 && <li>Aucun mouvement pour le moment.</li>}
            {usages.map(usage => <li key={usage.id}>
                <strong>{usage.type === "PICKUP" ? "Sortie" : "Retour"}</strong>
                {" "}le {new Date(usage.createdAt).toLocaleString()} · {CONDITION_LABELS[usage.condition]}
                {usage.comment && " · " + usage.comment}
            </li>)}
        </ul>
        <div className="usage-form">
            <select value={condition} onChange={(event) => setCondition(event.currentTarget.value)}>
                <option value="GOOD">Bon état</option>
                <option value="DAMAGED">Abîmé</option>
                <option value="BROKEN">Cassé</option>
            </select>
            <input placeholder="Commentaire" value={comment} onChange={(event) => setComment(event.currentTarget.value)} />
            <Button content="Enregistrer la sortie" className="primary" onClick={() => addUsage("PICKUP")} />
            <Button content="Enregistrer le retour" className="primary" onClick={() => addUsage("RETURN")} />
            <Button content="Fermer" onClick={onClose} />
        </div>
        {error && <p className="error">{error}</p>}
    </div>
}
