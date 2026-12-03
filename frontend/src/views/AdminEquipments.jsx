import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import EquipmentImage from "../components/EquipmentImage";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";
import { STATUS_LABELS, STATUS_COLORS, formatPrice } from "./Catalog";

const DEFAULT_ITEM = {
    name: "",
    brand: "",
    description: "",
    image: "",
    dailyPrice: 0,
    status: "AVAILABLE",
    categoryId: ""
};

export default function AdminEquipments() {
    const [equipments, setEquipments] = useState();
    const [categories, setCategories] = useState([]);
    const [formItem, setFormItem] = useState(DEFAULT_ITEM);
    const [errors, setErrors] = useState({});
    const [toDelete, setToDelete] = useState(null);

    function loadEquipments() {
        apiFetch("/equipments")
            .then(response => response.json())
            .then(data => setEquipments(data));
    }

    useEffect(() => {
        loadEquipments();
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
        const isEdit = formItem.id !== undefined;
        apiFetch(isEdit ? "/equipments/" + formItem.id : "/equipments", {
            method: isEdit ? "PATCH" : "POST",
            body: JSON.stringify({
                name: formItem.name,
                brand: formItem.brand,
                description: formItem.description,
                image: formItem.image,
                dailyPrice: formItem.dailyPrice,
                status: formItem.status,
                categoryId: formItem.categoryId
            })
        })
            .then(response => {
                if (response.status === 422) {
                    response.json().then(data => setErrors(data));
                    return;
                }
                // On recharge la liste pour avoir le nom de la catégorie à jour
                loadEquipments();
                setFormItem(DEFAULT_ITEM);
                setErrors({});
            });
    }

    function handleDelete() {
        apiFetch("/equipments/" + toDelete.id, {
            method: "DELETE"
        }).then(response => {
            if (response.ok) {
                setEquipments((oldEquipments) => oldEquipments.filter(item => item.id !== toDelete.id));
            }
            setToDelete(null);
        });
    }

    const columns = [
        {
            key: "name",
            label: "Matériel",
            render: (item) => <div className="with-thumb">
                <EquipmentImage className="thumb" image={item.image} />
                <strong>{item.name}</strong>
            </div>
        },
        { key: "brand", label: "Marque" },
        { key: "dailyPrice", label: "Prix / jour", value: (item) => formatPrice(item.dailyPrice) },
        { key: "category", label: "Catégorie", value: (item) => item.Category?.name },
        {
            key: "status",
            label: "Statut",
            value: (item) => STATUS_LABELS[item.status],
            render: (item) => <span className={"badge " + STATUS_COLORS[item.status]}>{STATUS_LABELS[item.status]}</span>
        }
    ];

    if (equipments === undefined) return <p>Chargement...</p>;
    return <div>
        <div className="page-header">
            <h2>Matériel</h2>
            <p className="subtitle">Ajoutez, modifiez ou retirez du matériel du catalogue</p>
        </div>
        <div className="admin-layout">
            <form className="card" onSubmit={handleSubmit}>
                <h3>{formItem.id ? "Modifier le matériel" : "Nouveau matériel"}</h3>
                <input name="name" placeholder="Nom" value={formItem.name} onChange={handleChange} />
                {errors.name && <p className="error">{errors.name.join(", ")}</p>}
                <input name="brand" placeholder="Marque (ex : Dell)" value={formItem.brand ?? ""} onChange={handleChange} />
                <input name="image" placeholder="Photo : nom du fichier (ex : dell-xps-13.jpg)" value={formItem.image ?? ""} onChange={handleChange} />
                {errors.image && <p className="error">Nom de fichier invalide (ex : dell-xps-13.jpg)</p>}
                <EquipmentImage className="image-preview" image={formItem.image} alt="Aperçu" />
                <label>Prix par jour (€)</label>
                <input name="dailyPrice" type="number" min="0" value={formItem.dailyPrice} onChange={handleChange} />
                {errors.dailyPrice && <p className="error">Prix invalide</p>}
                <textarea name="description" placeholder="Description" value={formItem.description ?? ""} onChange={handleChange} />
                <select name="categoryId" value={formItem.categoryId} onChange={handleChange}>
                    <option value="">-- Choisir une catégorie --</option>
                    {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
                {errors.categoryId && <p className="error">{errors.categoryId.join(", ")}</p>}
                <select name="status" value={formItem.status} onChange={handleChange}>
                    <option value="AVAILABLE">Disponible</option>
                    <option value="MAINTENANCE">En maintenance</option>
                    <option value="RETIRED">Retiré</option>
                </select>
                <Button content={formItem.id ? "Enregistrer" : "Ajouter"} className="primary" />
                {formItem.id && <Button type="button" content="Annuler" onClick={() => setFormItem(DEFAULT_ITEM)} />}
            </form>
            <div className="card">
                <DataTable
                    columns={columns}
                    data={equipments}
                    actions={(item) => <>
                        <Button content="Modifier" onClick={() => setFormItem({ ...item })} />
                        <Button content="Supprimer" className="danger" onClick={() => setToDelete(item)} />
                    </>}
                />
            </div>
        </div>
        <ConfirmModal
            open={toDelete !== null}
            message={"Supprimer " + toDelete?.name + " ? Ses réservations seront aussi supprimées."}
            confirmLabel="Supprimer"
            onConfirm={handleDelete}
            onCancel={() => setToDelete(null)}
        />
    </div>
}
