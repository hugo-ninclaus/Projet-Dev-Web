import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import EquipmentImage from "../components/EquipmentImage";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";

export const STATUS_LABELS = {
    PENDING: "En attente",
    APPROVED: "Validée",
    REJECTED: "Refusée",
    CANCELLED: "Annulée",
    IN_PROGRESS: "En cours",
    RETURNED: "Rendue"
};

export const STATUS_COLORS = {
    PENDING: "orange",
    APPROVED: "green",
    REJECTED: "red",
    CANCELLED: "",
    IN_PROGRESS: "blue",
    RETURNED: ""
};

export function StatusBadge({ status }) {
    return <span className={"badge " + STATUS_COLORS[status]}>{STATUS_LABELS[status]}</span>;
}

export default function MyReservations() {
    const [reservations, setReservations] = useState();
    const [toCancel, setToCancel] = useState(null);

    useEffect(() => {
        apiFetch("/reservations")
            .then(response => response.json())
            .then(data => setReservations(data));
    }, []);

    function handleCancel() {
        apiFetch("/reservations/" + toCancel.id, {
            method: "PATCH",
            body: JSON.stringify({ status: "CANCELLED" })
        })
            .then(response => response.json())
            .then(data => {
                setReservations((oldReservations) =>
                    oldReservations.map(item => item.id === data.id ? data : item)
                );
                setToCancel(null);
            });
    }

    const columns = [
        {
            key: "equipment",
            label: "Matériel",
            value: (item) => item.Equipment?.name,
            render: (item) => <div className="with-thumb">
                <EquipmentImage className="thumb" image={item.Equipment?.image} />
                <strong>{item.Equipment?.name}</strong>
            </div>
        },
        { key: "startDate", label: "Début", value: (item) => new Date(item.startDate).toLocaleDateString("fr-FR") },
        { key: "endDate", label: "Fin", value: (item) => new Date(item.endDate).toLocaleDateString("fr-FR") },
        { key: "status", label: "Statut", value: (item) => STATUS_LABELS[item.status], render: (item) => <StatusBadge status={item.status} /> }
    ];

    if (reservations === undefined) return <p>Chargement...</p>;
    return <div>
        <div className="page-header">
            <h2>Mes réservations</h2>
            <p className="subtitle">Suivez l&apos;état de vos demandes</p>
        </div>
        <div className="card">
            <DataTable
                columns={columns}
                data={reservations}
                emptyMessage="Vous n'avez pas encore de réservation."
                actions={(item) => ["PENDING", "APPROVED"].includes(item.status)
                    && <Button content="Annuler" className="danger" onClick={() => setToCancel(item)} />}
            />
        </div>
        <ConfirmModal
            open={toCancel !== null}
            message={"Annuler la réservation de " + toCancel?.Equipment?.name + " ?"}
            confirmLabel="Oui, annuler"
            onConfirm={handleCancel}
            onCancel={() => setToCancel(null)}
        />
    </div>
}
