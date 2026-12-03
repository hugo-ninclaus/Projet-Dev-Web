import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";

const DEFAULT_ITEM = {
    name: "",
    description: ""
};

export default function AdminCategories() {
    const [categories, setCategories] = useState();
    const [formItem, setFormItem] = useState(DEFAULT_ITEM);
    const [errors, setErrors] = useState({});
    const [toDelete, setToDelete] = useState(null);

    useEffect(() => {
        apiFetch("/categories")
            .then(response => response.json())
            .then(data => setCategories(data));
    }, []);

    function handleChange(event) {
        const key = event.currentTarget.name;
        const value = event.currentTarget.value;
        setFormItem((oldValue) => ({
            ...oldValue,
            [key]: value
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        // Si formItem a un id => modification, sinon => création
        const isEdit = formItem.id !== undefined;
        apiFetch(isEdit ? "/categories/" + formItem.id : "/categories", {
            method: isEdit ? "PATCH" : "POST",
            body: JSON.stringify(formItem)
        })
            .then(response => {
                if (response.status === 422) {
                    response.json().then(data => setErrors(data));
                    return;
                }
                response.json().then(data => {
                    if (isEdit) {
                        setCategories((oldCategories) => oldCategories.map(item => item.id === data.id ? data : item));
                    } else {
                        setCategories((oldCategories) => [...oldCategories, data]);
                    }
                    setFormItem(DEFAULT_ITEM);
                    setErrors({});
                });
            });
    }

    function handleDelete() {
        apiFetch("/categories/" + toDelete.id, {
            method: "DELETE"
        }).then(response => {
            if (response.ok) {
                setCategories((oldCategories) => oldCategories.filter(item => item.id !== toDelete.id));
            } else if (response.status === 409) {
                alert("Impossible : du matériel utilise cette catégorie");
            }
            setToDelete(null);
        });
    }

    const columns = [
        { key: "name", label: "Nom" },
        { key: "description", label: "Description" }
    ];

    if (categories === undefined) return <p>Chargement...</p>;
    return <div>
        <div className="page-header">
            <h2>Catégories</h2>
            <p className="subtitle">Organisez le catalogue par type de matériel</p>
        </div>
        <div className="admin-layout">
            <form className="card" onSubmit={handleSubmit}>
                <h3>{formItem.id ? "Modifier la catégorie" : "Nouvelle catégorie"}</h3>
                <input name="name" placeholder="Nom" value={formItem.name} onChange={handleChange} />
                {errors.name && <p className="error">{errors.name.join(", ")}</p>}
                <textarea name="description" placeholder="Description" value={formItem.description ?? ""} onChange={handleChange} />
                <Button content={formItem.id ? "Enregistrer" : "Ajouter"} className="primary" />
                {formItem.id && <Button type="button" content="Annuler" onClick={() => setFormItem(DEFAULT_ITEM)} />}
            </form>
            <div className="card">
                <DataTable
                    columns={columns}
                    data={categories}
                    actions={(item) => <>
                        <Button content="Modifier" onClick={() => setFormItem({ ...item })} />
                        <Button content="Supprimer" className="danger" onClick={() => setToDelete(item)} />
                    </>}
                />
            </div>
        </div>
        <ConfirmModal
            open={toDelete !== null}
            message={"Supprimer la catégorie " + toDelete?.name + " ?"}
            confirmLabel="Supprimer"
            onConfirm={handleDelete}
            onCancel={() => setToDelete(null)}
        />
    </div>
}
