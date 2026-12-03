import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";

export default function AdminUsers({ currentUser }) {
    const [users, setUsers] = useState();
    const [toDelete, setToDelete] = useState(null);

    useEffect(() => {
        apiFetch("/users")
            .then(response => response.json())
            .then(data => setUsers(data));
    }, []);

    function changeRole(user) {
        const role = user.role === "ADMIN" ? "USER" : "ADMIN";
        apiFetch("/users/" + user.id, {
            method: "PATCH",
            body: JSON.stringify({ role })
        })
            .then(response => response.json())
            .then(data => setUsers((oldUsers) => oldUsers.map(item => item.id === data.id ? data : item)));
    }

    function handleDelete() {
        apiFetch("/users/" + toDelete.id, {
            method: "DELETE"
        }).then(response => {
            if (response.ok) {
                setUsers((oldUsers) => oldUsers.filter(item => item.id !== toDelete.id));
            }
            setToDelete(null);
        });
    }

    const columns = [
        { key: "username", label: "Email" },
        { key: "role", label: "Rôle", render: (item) => <span className={item.role === "ADMIN" ? "badge blue" : "badge"}>{item.role}</span> },
        { key: "createdAt", label: "Inscrit le", value: (item) => new Date(item.createdAt).toLocaleDateString() }
    ];

    if (users === undefined) return <p>Chargement...</p>;
    return <div>
        <div className="page-header">
            <h2>Utilisateurs</h2>
            <p className="subtitle">Gérez les comptes et les rôles</p>
        </div>
        <div className="card">
            <DataTable
                columns={columns}
                data={users}
                actions={(item) => item.id !== currentUser.id && <>
                    <Button content={item.role === "ADMIN" ? "Passer USER" : "Passer ADMIN"} onClick={() => changeRole(item)} />
                    <Button content="Supprimer" className="danger" onClick={() => setToDelete(item)} />
                </>}
            />
        </div>
        <ConfirmModal
            open={toDelete !== null}
            message={"Supprimer " + toDelete?.username + " et toutes ses réservations ?"}
            confirmLabel="Supprimer"
            onConfirm={handleDelete}
            onCancel={() => setToDelete(null)}
        />
    </div>
}
