import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import EquipmentImage from "../components/EquipmentImage";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";
import UsagePanel from "./UsagePanel";
import { STATUS_LABELS, StatusBadge } from "./MyReservations";

export default function AdminReservations() {
    const [reservations, setReservations] = useState();
    const [toDelete, setToDelete] = useState(null);
    const [selected, setSelected] = useState(null);

    function loadReservations() {
        apiFetch("/reservations")
            .then(response => response.json())
            .then(data => setReservations(data));
    }

    useEffect(() => {
        loadReservations();
    }, []);

    function changeStatus(reservation, status) {
        apiFetch("/reservations/" + reservation.id, {
            method: "PATCH",
            body: JSON.stringify({ status })
        }).then(() => loadReservations());
    }

    function handleDelete() {
        apiFetch("/reservations/" + toDelete.id, {
            method: "DELETE"
        }).then(() => {
            setToDelete(null);
            loadReservations();
        });
    }

    const columns = [
        { key: "user", label: "Utilisateur", value: (item) => item.User?.username },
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

    function renderActions(item) {
        return <>
            {item.status === "PENDING" && <>
                <Button content="Valider" className="primary" onClick={() => changeStatus(item, "APPROVED")} />
                <Button content="Refuser" onClick={() => changeStatus(item, "REJECTED")} />
            </>}
            <Button content="Suivi" onClick={() => setSelected(item)} />
            <Button content="Supprimer" className="danger" onClick={() => setToDelete(item)} />
        </>
    }

    if (reservations === undefined) return <p>Chargement...</p>;
    return <div>
        <div className="page-header">
            <h2>Réservations</h2>
            <p className="subtitle">Validez les demandes et suivez la sortie et le retour du matériel</p>
        </div>
        <div className="card">
            <DataTable columns={columns} data={reservations} actions={renderActions} itemsPerPage={8} />
        </div>
        {selected && <UsagePanel
            reservation={selected}
            onClose={() => setSelected(null)}
            onChange={loadReservations}
        />}
        <ConfirmModal
            open={toDelete !== null}
            message="Supprimer définitivement cette réservation ?"
            confirmLabel="Supprimer"
            onConfirm={handleDelete}
            onCancel={() => setToDelete(null)}
        />
    </div>
}
