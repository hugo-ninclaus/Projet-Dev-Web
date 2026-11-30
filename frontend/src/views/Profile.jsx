import { useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";

export default function Profile({ user }) {
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        apiFetch("/users/" + user.id, {
            method: "PATCH",
            body: JSON.stringify({ password })
        })
            .then(response => {
                if (response.ok) {
                    setMessage("Mot de passe modifié");
                    setPassword("");
                } else {
                    setMessage("Le mot de passe doit faire au moins 6 caractères");
                }
            });
    }

    return <div className="card auth-card">
        <div className="page-header">
            <h2>Mon profil</h2>
            <p className="subtitle">{user.username}</p>
            <p><span className={user.role === "ADMIN" ? "badge blue" : "badge"}>{user.role}</span></p>
        </div>
        <form onSubmit={handleSubmit}>
            <h3>Changer mon mot de passe</h3>
            <input type="password" placeholder="Nouveau mot de passe" value={password} onChange={(event) => setPassword(event.currentTarget.value)} />
            {message && <p className="subtitle">{message}</p>}
            <Button content="Enregistrer" className="primary" />
        </form>
    </div>
}
