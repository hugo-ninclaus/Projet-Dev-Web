import { useState } from "react";
import Button from "./Button";

// Composant générique : tableau + recherche + pagination
// columns = [{ key: "name", label: "Nom", value: (item) => ..., render: (item) => <JSX> }]
//   - value (optionnel) : la valeur texte (utilisée pour l'affichage ET la recherche)
//   - render (optionnel) : un affichage personnalisé (badge, bouton...)
// actions (optionnel) = (item) => <JSX> : boutons affichés au bout de chaque ligne
// renderCard (optionnel) = (item) => <JSX> : si on le donne, on affiche une grille de cartes au lieu d'un tableau
//   (la recherche et la pagination marchent pareil)
export default function DataTable({ columns, data, actions, renderCard, itemsPerPage = 5, emptyMessage = "Aucune donnée." }) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    function getValue(item, column) {
        if (column.value) return column.value(item);
        return item[column.key];
    }

    // 1. Recherche : on garde les lignes dont une colonne contient le texte
    const filteredData = data.filter(item =>
        columns.some(column =>
            String(getValue(item, column) ?? "").toLowerCase().includes(search.toLowerCase())
        )
    );

    // 2. Pagination
    const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
    const currentPage = Math.min(page, totalPages);
    const pageData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    function handleSearch(event) {
        setSearch(event.currentTarget.value);
        setPage(1);
    }

    return <div className="data-table">
        <input className="search" placeholder="Rechercher..." value={search} onChange={handleSearch} />
        {renderCard && <div className="card-grid">
            {pageData.length === 0 && <p className="subtitle">{emptyMessage}</p>}
            {pageData.map(item => <div key={item.id}>{renderCard(item)}</div>)}
        </div>}
        {!renderCard && <table>
            <thead>
                <tr>
                    {columns.map(column => <th key={column.key}>{column.label}</th>)}
                    {actions && <th>Actions</th>}
                </tr>
            </thead>
            <tbody>
                {pageData.length === 0 && <tr>
                    <td className="empty" colSpan={columns.length + (actions ? 1 : 0)}>{emptyMessage}</td>
                </tr>}
                {pageData.map(item => <tr key={item.id}>
                    {columns.map(column => <td key={column.key}>
                        {column.render ? column.render(item) : getValue(item, column)}
                    </td>)}
                    {actions && <td>{actions(item)}</td>}
                </tr>)}
            </tbody>
        </table>}
        <div className="pagination">
            <Button content="Précédent" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} />
            <span>Page {currentPage} sur {totalPages} · {filteredData.length} résultat(s)</span>
            <Button content="Suivant" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} />
        </div>
    </div>
}
