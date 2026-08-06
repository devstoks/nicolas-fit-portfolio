import "./Login.css";

import { saveToken } from "../services/api";

import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    async function handleLogin(email, password) {
        try {
            const response = await fetch("http://localhost:8080/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success) {
                saveToken(data.token);
                navigate("/dashboard");
            } else {
                alert("Login failed: " + data.message);
            }

        } catch (error) {
            alert("Não foi possível conectar ao servidor. Tente novamente.");
        }
    }

    return (
        <main className="login">

            <div className="login-card">

                <h1>Dashboard</h1>

                <p>Faça login para continuar.</p>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target);
                        const email = formData.get("email");
                        const password = formData.get("password");
                        handleLogin(email, password);
                    }}
                >

                    <input
                        type="email"
                        name="email"
                        placeholder="E-mail"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Senha"
                    />

                    <button type="submit">

                        Entrar

                    </button>

                </form>

            </div>

        </main>

    );
}

export default Login;