import "./Login.css";

async function fazerLogin() {

    const resposta = await fetch("http://localhost:8080/auth/login", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            email: "admin@gmail.com",
            password: "123456"

        })

    });

    const texto = await resposta.text();

    console.log(texto);

}

function Login() {

    return (

        <main className="login">

            <div className="login-card">

                <h1>Dashboard</h1>

                <p>Faça login para continuar.</p>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        fazerLogin();
                    }}
                >

                    <input
                        type="email"
                        placeholder="E-mail"
                    />

                    <input
                        type="password"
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