import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../../services/api";   // ← 3 níveis
import "./Settings.css";                             // ← mesmo nível

function Settings() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ============================================================
    // DADOS DO USUÁRIO
    // ============================================================
    const [user, setUser] = useState({
        name: "",
        email: "",
        isGoogleAuth: false,
        isTwoFactorEnabled: false,
    });

    // ============================================================
    // FORMULÁRIOS
    // ============================================================
    const [emailForm, setEmailForm] = useState({
        newEmail: "",
        confirmEmail: "",
        password: "",
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [twoFactorForm, setTwoFactorForm] = useState({
        code: "",
    });

    const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
    const [twoFactorQRCode, setTwoFactorQRCode] = useState("");
    const [twoFactorSecret, setTwoFactorSecret] = useState("");

    // ============================================================
    // CARREGAR DADOS DO USUÁRIO
    // ============================================================
// ============================================================
// CARREGAR DADOS DO USUÁRIO
// ============================================================
useEffect(() => {
    let cancelled = false;

    const fetchUserData = async () => {
        try {
            const response = await apiFetch("/api/users/me");

            // Se o apiFetch retornou vazio, não faz nada
            if (!response || cancelled) {
                setLoading(false);
                return;
            }

            // Só processa se for 200
            if (response.ok) {
                const data = await response.json();
                if (!cancelled) {
                    setUser({
                        name: data.name || "",
                        email: data.email || "",
                        isGoogleAuth: data.isGoogleAuth || false,
                        isTwoFactorEnabled: data.isTwoFactorEnabled || false,
                    });
                }
            } else {
                // Não desloga — só avisa no console
                console.warn(
                    "[Settings] Não foi possível carregar dados do usuário:",
                    response.status
                );
            }
        } catch (err) {
            // Não desloga — só avisa
            console.warn("[Settings] Erro ao carregar dados do usuário:", err);
        } finally {
            if (!cancelled) setLoading(false);
        }
    };

    fetchUserData();

    return () => {
        cancelled = true;
    };
}, []);

    // ============================================================
    // HANDLERS - EMAIL
    // ============================================================
    const handleEmailChange = (e) => {
        setEmailForm({ ...emailForm, [e.target.name]: e.target.value });
    };

    const handleSubmitEmail = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (emailForm.newEmail !== emailForm.confirmEmail) {
            setError("Os emails não coincidem.");
            return;
        }

        if (!emailForm.password) {
            setError("Digite sua senha para confirmar.");
            return;
        }

        setSaving(true);
        try {
            const response = await apiFetch("/api/users/email", {
                method: "PUT",
                body: JSON.stringify({
                    newEmail: emailForm.newEmail,
                    password: emailForm.password,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Falha ao alterar email.");
            }

            setSuccess("Email alterado com sucesso! Um código de verificação foi enviado para seu novo email.");
            setEmailForm({ newEmail: "", confirmEmail: "", password: "" });
            setUser(prev => ({ ...prev, email: emailForm.newEmail }));
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ============================================================
    // HANDLERS - SENHA
    // ============================================================
    const handlePasswordChange = (e) => {
        setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    };

    const handleSubmitPassword = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError("As senhas não coincidem.");
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            setError("A nova senha deve ter pelo menos 6 caracteres.");
            return;
        }

        setSaving(true);
        try {
            const response = await apiFetch("/api/users/password", {
                method: "PUT",
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Falha ao alterar senha.");
            }

            setSuccess("Senha alterada com sucesso!");
            setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ============================================================
    // HANDLERS - GOOGLE AUTH
    // ============================================================
    const handleGoogleAuth = async () => {
        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await apiFetch("/api/auth/google", {
                method: "POST",
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Falha ao conectar com Google.");
            }

            const data = await response.json();
            window.location.href = data.url;
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    };

    const handleGoogleDisconnect = async () => {
        if (!confirm("Tem certeza que deseja desconectar sua conta Google?")) return;

        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await apiFetch("/api/auth/google/disconnect", {
                method: "POST",
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Falha ao desconectar Google.");
            }

            setSuccess("Conta Google desconectada com sucesso.");
            setUser(prev => ({ ...prev, isGoogleAuth: false }));
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ============================================================
    // HANDLERS - 2FA
    // ============================================================
    const handleSetupTwoFactor = async () => {
        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await apiFetch("/api/users/2fa/setup", {
                method: "POST",
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Falha ao configurar 2FA.");
            }

            const data = await response.json();
            setTwoFactorQRCode(data.qrCode);
            setTwoFactorSecret(data.secret);
            setShowTwoFactorSetup(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleVerifyTwoFactor = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await apiFetch("/api/users/2fa/verify", {
                method: "POST",
                body: JSON.stringify({
                    code: twoFactorForm.code,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Código inválido.");
            }

            setSuccess("Autenticação de dois fatores ativada com sucesso!");
            setUser(prev => ({ ...prev, isTwoFactorEnabled: true }));
            setShowTwoFactorSetup(false);
            setTwoFactorForm({ code: "" });
            setTwoFactorQRCode("");
            setTwoFactorSecret("");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDisableTwoFactor = async () => {
        if (!confirm("Tem certeza que deseja desativar a autenticação de dois fatores?")) return;

        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await apiFetch("/api/users/2fa/disable", {
                method: "POST",
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Falha ao desativar 2FA.");
            }

            setSuccess("Autenticação de dois fatores desativada.");
            setUser(prev => ({ ...prev, isTwoFactorEnabled: false }));
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="settings-page">
                <div className="settings-loading">Carregando configurações...</div>
            </div>
        );
    }

    return (
        <div className="settings-page">
            <div className="settings-container">
                <div className="settings-header">
                    <h1>Configurações</h1>
                    <p className="subtitle">Gerencie suas configurações de conta e segurança</p>
                </div>

                <div className="settings-grid">
                    {/* ============================================================
                        PERFIL
                    ============================================================ */}
                    <div className="settings-card profile-card">
                        <div className="settings-card-header">
                            <h2>Perfil</h2>
                            <span className="card-badge">Informações</span>
                        </div>
                        <div className="settings-card-body">
                            <div className="profile-info">
                                <div className="info-item">
                                    <label>Nome</label>
                                    <span>{user.name || "Não definido"}</span>
                                </div>
                                <div className="info-item">
                                    <label>Email</label>
                                    <span>{user.email}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ============================================================
                        ALTERAR EMAIL
                    ============================================================ */}
                    <div className="settings-card">
                        <div className="settings-card-header">
                            <h2>Alterar Email</h2>
                            <span className="card-badge">Segurança</span>
                        </div>
                        <div className="settings-card-body">
                            <p className="card-description">
                                Um código de verificação será enviado para o novo email.
                            </p>
                            <form onSubmit={handleSubmitEmail} className="settings-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Novo Email</label>
                                        <input
                                            type="email"
                                            name="newEmail"
                                            value={emailForm.newEmail}
                                            onChange={handleEmailChange}
                                            placeholder="novo@email.com"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Confirmar Novo Email</label>
                                        <input
                                            type="email"
                                            name="confirmEmail"
                                            value={emailForm.confirmEmail}
                                            onChange={handleEmailChange}
                                            placeholder="novo@email.com"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Senha Atual</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={emailForm.password}
                                        onChange={handleEmailChange}
                                        placeholder="Digite sua senha atual"
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? "Alterando..." : "Alterar Email"}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* ============================================================
                        ALTERAR SENHA
                    ============================================================ */}
                    <div className="settings-card">
                        <div className="settings-card-header">
                            <h2>Alterar Senha</h2>
                            <span className="card-badge">Segurança</span>
                        </div>
                        <div className="settings-card-body">
                            <form onSubmit={handleSubmitPassword} className="settings-form">
                                <div className="form-group">
                                    <label>Senha Atual</label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordForm.currentPassword}
                                        onChange={handlePasswordChange}
                                        placeholder="Digite sua senha atual"
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Nova Senha</label>
                                        <input
                                            type="password"
                                            name="newPassword"
                                            value={passwordForm.newPassword}
                                            onChange={handlePasswordChange}
                                            placeholder="Nova senha (mínimo 6 caracteres)"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Confirmar Nova Senha</label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            value={passwordForm.confirmPassword}
                                            onChange={handlePasswordChange}
                                            placeholder="Confirme a nova senha"
                                            required
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? "Alterando..." : "Alterar Senha"}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* ============================================================
                        GOOGLE AUTH
                    ============================================================ */}
                    <div className="settings-card">
                        <div className="settings-card-header">
                            <h2>Autenticação Google</h2>
                            <span className="card-badge">Social</span>
                        </div>
                        <div className="settings-card-body">
                            <p className="card-description">
                                Conecte sua conta Google para fazer login rapidamente.
                            </p>
                            <div className="auth-status">
                                {user.isGoogleAuth ? (
                                    <div className="auth-connected">
                                        <span className="status-badge success">✓ Conectado</span>
                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={handleGoogleDisconnect}
                                            disabled={saving}
                                        >
                                            Desconectar Google
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        className="btn-google"
                                        onClick={handleGoogleAuth}
                                        disabled={saving}
                                    >
                                        <svg viewBox="0 0 24 24" width="20" height="20">
                                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                        </svg>
                                        Conectar com Google
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ============================================================
                        2FA
                    ============================================================ */}
                    <div className="settings-card">
                        <div className="settings-card-header">
                            <h2>Autenticação de Dois Fatores</h2>
                            <span className="card-badge">Segurança</span>
                        </div>
                        <div className="settings-card-body">
                            <p className="card-description">
                                Adicione uma camada extra de segurança à sua conta.
                            </p>

                            {user.isTwoFactorEnabled ? (
                                <div className="auth-status">
                                    <div className="auth-connected">
                                        <span className="status-badge success">✓ Ativado</span>
                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={handleDisableTwoFactor}
                                            disabled={saving}
                                        >
                                            Desativar 2FA
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {!showTwoFactorSetup ? (
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={handleSetupTwoFactor}
                                            disabled={saving}
                                        >
                                            Configurar 2FA
                                        </button>
                                    ) : (
                                        <div className="two-factor-setup">
                                            <p className="setup-instructions">
                                                1. Escaneie o QR Code com seu aplicativo autenticador (Google Authenticator, Authy, etc.)
                                            </p>
                                            <div className="qr-code-container">
                                                {twoFactorQRCode ? (
                                                    <img src={twoFactorQRCode} alt="QR Code 2FA" />
                                                ) : (
                                                    <div className="qr-placeholder">Carregando QR Code...</div>
                                                )}
                                            </div>
                                            <p className="setup-instructions">
                                                2. Digite o código de 6 dígitos gerado pelo aplicativo
                                            </p>
                                            <form onSubmit={handleVerifyTwoFactor} className="settings-form">
                                                <div className="form-group">
                                                    <label>Código 2FA</label>
                                                    <input
                                                        type="text"
                                                        name="code"
                                                        value={twoFactorForm.code}
                                                        onChange={(e) => setTwoFactorForm({ code: e.target.value })}
                                                        placeholder="000000"
                                                        maxLength="6"
                                                        required
                                                    />
                                                </div>
                                                <div className="form-actions">
                                                    <button
                                                        type="button"
                                                        className="btn-secondary"
                                                        onClick={() => {
                                                            setShowTwoFactorSetup(false);
                                                            setTwoFactorQRCode("");
                                                            setTwoFactorSecret("");
                                                            setTwoFactorForm({ code: "" });
                                                        }}
                                                        disabled={saving}
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        className="btn-primary"
                                                        disabled={saving}
                                                    >
                                                        {saving ? "Verificando..." : "Verificar e Ativar"}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* ============================================================
                        MENSAGENS
                    ============================================================ */}
                    {error && (
                        <div className="error-message">{error}</div>
                    )}

                    {success && (
                        <div className="success-message">{success}</div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Settings;