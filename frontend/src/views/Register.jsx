import { useState } from "react";
import apiFetch from "../api";
import Button from "../components/Button";

export default function Register({ onRegistered }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});

    function handleSubmit(event) {
        event.preventDefault();
        apiFetch("/users", {
            method: "POST",
            body: JSON.stringify({ username, password })
        })
            .then(response => {
                if (response.status === 422) {
                    response.json().then(data => setErrors(data));
                } else if (response.ok) {
                    alert("Compte créé, vous pouvez vous connecter");
                    onRegistered();
                }
            });
    }

    return <div className="card auth-card">
        <form onSubmit={handleSubmit}>
            <div>
                <h2>Inscription</h2>
                <p className="subtitle">Créez un compte pour réserver du matériel</p>
            </div>
            <input type="email" placeholder="Email" value={username} onChange={(event) => setUsername(event.currentTarget.value)} />
            {errors.username && <p className="error">Email invalide ou déjà utilisé</p>}
            <input type="password" placeholder="Mot de passe (6 caractères min.)" value={password} onChange={(event) => setPassword(event.currentTarget.value)} />
            {errors.password && <p className="error">Le mot de passe doit faire au moins 6 caractères</p>}
            <Button content="Créer mon compte" className="primary" />
        </form>
    </div>
}
