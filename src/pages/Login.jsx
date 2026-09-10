import "./Login.css";

import { useState } from "react";
import { saveToken } from "../services/api";
import { useNavigate, useLocation } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    // Se o usuário foi redirecionado pelo PrivateRoute,
    // location.state.from tem a página que ele tentou acessar
    const from = location.state?.from?.pathname || "/dashboard";

    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleLogin(email, password) {
        setErro("");
        setCarregando(true);

        try {
            const response = await fetch("http://localhost:8080/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success) {
                saveToken(data.token);
                // Volta para onde o usuário queria ir (ou /dashboard)
                navigate(from, { replace: true });
            } else {
                setErro(data.message || "Credenciais inválidas.");
            }
        } catch (error) {
            setErro("Não foi possível conectar ao servidor. Tente novamente.");
        } finally {
            setCarregando(false);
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
                        required
                        disabled={carregando}
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Senha"
                        required
                        disabled={carregando}
                    />

                    {erro && (
                        <p className="login-error">{erro}</p>
                    )}

                    <button type="submit" disabled={carregando}>
                        {carregando ? "Entrando..." : "Entrar"}
                    </button>

                </form>

            </div>

        </main>

    );
}

export default Login;