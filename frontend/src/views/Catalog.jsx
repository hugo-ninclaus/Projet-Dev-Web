import { useEffect, useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";
import EquipmentImage from "../components/EquipmentImage";
import DataTable from "../components/DataTable";
import EquipmentDetails from "./EquipmentDetails";

export const STATUS_LABELS = {
    AVAILABLE: "Disponible",
    MAINTENANCE: "En maintenance",
    RETIRED: "Retiré"
};

// 1500 => "1 500 €"
export function formatPrice(price) {
    return price.toLocaleString("fr-FR") + " €";
}

// Couleur du badge (classes CSS dans index.css)
export const STATUS_COLORS = {
    AVAILABLE: "green",
    MAINTENANCE: "orange",
    RETIRED: "red"
};

export default function Catalog({ user }) {
    const [equipments, setEquipments] = useState();
    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState("");
    // Le matériel affiché dans la fenêtre de détail (null = fenêtre fermée)
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        apiFetch("/categories")
            .then(response => response.json())
            .then(data => setCategories(data));
    }, []);

    useEffect(() => {
        let url = "/equipments";
        if (categoryId) url += "?categoryId=" + categoryId;
        apiFetch(url)
            .then(response => response.json())
            .then(data => setEquipments(data));
    }, [categoryId]);

    // Colonnes utilisées par la recherche de DataTable (nom, marque, catégorie, description)
    const columns = [
        { key: "name", label: "Nom" },
        { key: "brand", label: "Marque" },
        { key: "category", label: "Catégorie", value: (item) => item.Category?.name },
        { key: "description", label: "Description" }
    ];

    // Une carte produit (affichée par DataTable grâce à renderCard) : un clic ouvre le détail
    function renderCard(item) {
        return <div className="product-card" onClick={() => setSelected(item)}>
            <EquipmentImage className="product-image" image={item.image} alt={item.name} />
            <div className="product-body">
                <span className="product-brand">{item.brand} · {item.Category?.name}</span>
                <h3 className="product-name">{item.name}</h3>
                <p className="product-description">{item.description}</p>
                <p className="product-price">{formatPrice(item.dailyPrice)} <span>/ jour</span></p>
                <div className="product-footer">
                    <span className={"badge " + STATUS_COLORS[item.status]}>{STATUS_LABELS[item.status]}</span>
                    {item.status === "AVAILABLE" && <Button content="Réserver" className="primary" />}
                </div>
            </div>
        </div>
    }

    if (equipments === undefined) return <p>Chargement...</p>;
    return <div>
        <div className="hero">
            <div>
                <span className="hero-label">Location premium</span>
                <h2>Le meilleur du matériel pro, sans l'acheter.</h2>
                <p>Stations IA NVIDIA, gamme Dell Pro Max, Mac Studio M3 Ultra, écrans de référence 6K et caméras cinéma ARRI, RED et Sony. Chaque appareil est vérifié et calibré avant chaque location.</p>
            </div>
            <EquipmentImage className="hero-image" image="hero.jpg" alt="Matériel haut de gamme" />
        </div>
        <div className="category-filters">
            <button className={categoryId === "" ? "chip active" : "chip"} onClick={() => setCategoryId("")}>
                Tout
            </button>
            {categories.map(category => <button
                key={category.id}
                className={categoryId === category.id ? "chip active" : "chip"}
                onClick={() => setCategoryId(category.id)}
            >
                {category.name}
            </button>)}
        </div>
        <DataTable
            columns={columns}
            data={equipments}
            renderCard={renderCard}
            itemsPerPage={8}
            emptyMessage="Aucun matériel."
        />
        {selected && <EquipmentDetails equipment={selected} user={user} onClose={() => setSelected(null)} />}
    </div>
}
