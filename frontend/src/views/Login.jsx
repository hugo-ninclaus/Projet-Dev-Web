import { useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";

export default function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        apiFetch("/security/login", {
            method: "POST",
            body: JSON.stringify({ username, password })
        })
            .then(response => {
                if (!response.ok) throw new Error("Identifiants incorrects");
                return response.json();
            })
            .then(data => onLogin(data.token))
            .catch(error => setError(error.message));
    }

    return <div className="card auth-card">
        <form onSubmit={handleSubmit}>
            <div>
                <h2>Connexion</h2>
                <p className="subtitle">Accédez à vos réservations</p>
            </div>
            <input type="email" placeholder="Email" value={username} onChange={(event) => setUsername(event.currentTarget.value)} />
            <input type="password" placeholder="Mot de passe" value={password} onChange={(event) => setPassword(event.currentTarget.value)} />
            {error && <p className="error">{error}</p>}
            <Button content="Se connecter" className="primary" />
        </form>
    </div>
}
