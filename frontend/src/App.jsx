import { useEffect, useState } from "react";
import apiFetch from "./api";
import Button from "./components/Button";
import Login from "./views/Login";
import Register from "./views/Register";
import Profile from "./views/Profile";
import Catalog from "./views/Catalog";
import ReservationForm from "./views/ReservationForm";
import MyReservations from "./views/MyReservations";
import AdminCategories from "./views/AdminCategories";
import AdminEquipments from "./views/AdminEquipments";
import AdminReservations from "./views/AdminReservations";
import AdminUsers from "./views/AdminUsers";

export default function App() {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [page, setPage] = useState("catalog");
    const [selectedEquipment, setSelectedEquipment] = useState(null);

    useEffect(() => {
        if (token) {
            localStorage.setItem("token", token);
            apiFetch("/users/me")
                .then(response => {
                    if (!response.ok) throw new Error("Token invalide");
                    return response.json();
                })
                .then(data => setUser(data))
                .catch(() => setToken(null));
        } else {
            localStorage.removeItem("token");
            setUser(null);
            setPage("catalog");
        }
    }, [token]);

    function handleLogin(newToken) {
        setToken(newToken);
        setPage("catalog");
    }

    function handleReserve(equipment) {
        setSelectedEquipment(equipment);
        setPage("reserve");
    }

    const isAdmin = user?.role === "ADMIN";

    // Classe CSS du bouton de menu : "active" si c'est la page affichée
    function navClass(name) {
        return page === name ? "nav-link active" : "nav-link";
    }

    return <>
        <header className="navbar">
            <div className="brand">
                <span className="brand-logo">R</span>
                Rentek
            </div>
            <nav>
                <button className={navClass("catalog")} onClick={() => setPage("catalog")}>Catalogue</button>
                {user && <button className={navClass("my-reservations")} onClick={() => setPage("my-reservations")}>Mes réservations</button>}
                {isAdmin && <>
                    <span className="nav-separator" />
                    <button className={navClass("admin-reservations")} onClick={() => setPage("admin-reservations")}>Réservations</button>
                    <button className={navClass("admin-equipments")} onClick={() => setPage("admin-equipments")}>Matériel</button>
                    <button className={navClass("admin-categories")} onClick={() => setPage("admin-categories")}>Catégories</button>
                    <button className={navClass("admin-users")} onClick={() => setPage("admin-users")}>Utilisateurs</button>
                </>}
                <span className="nav-separator" />
                {user && <>
                    <button className={navClass("profile")} onClick={() => setPage("profile")}>{user.username}</button>
                    <Button content="Déconnexion" onClick={() => setToken(null)} />
                </>}
                {!user && <>
                    <button className={navClass("login")} onClick={() => setPage("login")}>Connexion</button>
                    <Button content="Inscription" className="primary" onClick={() => setPage("register")} />
                </>}
            </nav>
        </header>
        <main>
            {page === "catalog" && <Catalog user={user} onReserve={handleReserve} />}
            {page === "login" && <Login onLogin={handleLogin} />}
            {page === "register" && <Register onRegistered={() => setPage("login")} />}
            {page === "profile" && user && <Profile user={user} />}
            {page === "reserve" && user && <ReservationForm equipment={selectedEquipment} onDone={() => setPage("my-reservations")} />}
            {page === "my-reservations" && user && <MyReservations />}
            {page === "admin-reservations" && isAdmin && <AdminReservations />}
            {page === "admin-equipments" && isAdmin && <AdminEquipments />}
            {page === "admin-categories" && isAdmin && <AdminCategories />}
            {page === "admin-users" && isAdmin && <AdminUsers currentUser={user} />}
        </main>
    </>
}
