import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getPersonalization, savePersonalization } from "../../../services/personalizationApi";
import { getPublishedProjects } from "../../../services/projectsApi";
import { FiHome, FiImage, FiLink, FiEye, FiRefreshCcw, FiSave, FiX } from "react-icons/fi";
import { HiPhotograph } from "react-icons/hi";

import HomeTab from "./tabs/HomeTab";
import PrintsTab from "./tabs/PrintsTab";
import SocialTab from "./tabs/SocialTab";

import PreviewPanel from "../../../components/PreviewPanel/PreviewPanel";

import "./Personalization.css";

function Personalization() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [activeTab, setActiveTab] = useState("home");

    // ============================================================
    // ESTADOS GLOBAIS
    // ============================================================
    // HOME
    const [homeBackground, setHomeBackground] = useState("");

    // PRINTS
    const [printsBackground, setPrintsBackground] = useState("");
    const [printsHeroDesktop, setPrintsHeroDesktop] = useState("");
    const [printsHeroMobile, setPrintsHeroMobile] = useState("");
    const [containers, setContainers] = useState([]);

    // SOCIAL
    const [socialLinks, setSocialLinks] = useState({
        instagram: "",
        twitter: "",
        email: "",
        github: "",
        linkedin: "",
        youtube: "",
    });

    // ✅ PROJETOS (pra usar no preview da Home)
    const [projetos, setProjetos] = useState([]);

    // ============================================================
    // DETECÇÃO DE MUDANÇAS
    // ============================================================
    const [hasChanges, setHasChanges] = useState(false);
    const initialValuesRef = useRef({
        homeBackground: "",
        printsBackground: "",
        printsHeroDesktop: "",
        printsHeroMobile: "",
        containers: [],
        socialLinks: {},
    });
    const isInitialLoad = useRef(true);
    const isSubmitting = useRef(false);

    const checkForChanges = () => {
        if (loading) return false;

        const initial = initialValuesRef.current;
        const containersEqual = JSON.stringify(containers) === JSON.stringify(initial.containers);
        const socialEqual = JSON.stringify(socialLinks) === JSON.stringify(initial.socialLinks);

        return (
            homeBackground !== initial.homeBackground ||
            printsBackground !== initial.printsBackground ||
            printsHeroDesktop !== initial.printsHeroDesktop ||
            printsHeroMobile !== initial.printsHeroMobile ||
            !containersEqual ||
            !socialEqual
        );
    };

    useEffect(() => {
        if (isInitialLoad.current) {
            isInitialLoad.current = false;
            return;
        }
        if (!loading) {
            setHasChanges(checkForChanges());
        }
    }, [
        homeBackground,
        printsBackground,
        printsHeroDesktop,
        printsHeroMobile,
        containers,
        socialLinks,
        loading
    ]);

    // ============================================================
    // PROTEÇÃO CONTRA SAÍDA
    // ============================================================
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasChanges && !isSubmitting.current) {
                e.preventDefault();
                e.returnValue = "Você tem alterações não salvas. Tem certeza que deseja sair?";
                return e.returnValue;
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);

        const unblock = navigate && hasChanges && !isSubmitting.current
            ? navigate(() => {
                const confirmMessage = "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.";
                if (!window.confirm(confirmMessage)) return false;
                return true;
            })
            : null;

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            if (unblock) unblock();
        };
    }, [hasChanges, navigate]);

    // ============================================================
    // CARREGAR PROJETOS (pra preview da Home)
    // ============================================================
    useEffect(() => {
        getPublishedProjects()
            .then((data) => setProjetos(data || []))
            .catch(() => setProjetos([]));
    }, []);

    // ============================================================
    // CARREGAR DADOS DA PERSONALIZAÇÃO
    // ============================================================
    useEffect(() => {
        const fetchPersonalization = async () => {
            try {
                const data = await getPersonalization();

                const newHomeBackground = data.homeBackground || "";
                const newPrintsBackground = data.printsBackground || "";
                const newPrintsHeroDesktop = data.printsHeroDesktop || "";
                const newPrintsHeroMobile = data.printsHeroMobile || "";
                const newSocialLinks = data.socialLinks || {};

                setHomeBackground(newHomeBackground);
                setPrintsBackground(newPrintsBackground);
                setPrintsHeroDesktop(newPrintsHeroDesktop);
                setPrintsHeroMobile(newPrintsHeroMobile);

                let newContainers = [];
                if (data.prints && data.prints.length > 0) {
                    newContainers = buildContainersFromPrints(data.prints);
                }
                setContainers(newContainers);

                setSocialLinks(prev => ({ ...prev, ...newSocialLinks }));

                initialValuesRef.current = {
                    homeBackground: newHomeBackground,
                    printsBackground: newPrintsBackground,
                    printsHeroDesktop: newPrintsHeroDesktop,
                    printsHeroMobile: newPrintsHeroMobile,
                    containers: newContainers,
                    socialLinks: newSocialLinks,
                };

                isInitialLoad.current = true;
                setHasChanges(false);
            } catch (err) {
                console.error("Erro ao carregar personalização:", err);
                setError("Falha ao carregar dados de personalização.");
            } finally {
                setLoading(false);
            }
        };

        fetchPersonalization();
    }, []);

    // ============================================================
    // SUBMIT
    // ============================================================
    const handleSubmit = async (event) => {
        if (event) event.preventDefault();   // ✅ tolera ser chamado sem event

        if (!hasChanges) {
            setError("Nenhuma alteração para salvar.");
            setTimeout(() => setError(""), 3000);
            return;
        }

        isSubmitting.current = true;
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const prints = [];
            containers.forEach((container) => {
                container.images.forEach((img) => {
                    prints.push({
                        url: img.url,
                        title: img.title || "",
                        caption: img.caption || "",
                        position: prints.length,
                        layout: container.type,
                    });
                });
            });

            const payload = {
                homeBackground: homeBackground || "",
                printsBackground: printsBackground || "",
                printsHeroDesktop: printsHeroDesktop || "",
                printsHeroMobile: printsHeroMobile || "",
                prints: prints,
                socialLinks: socialLinks,
            };

            await savePersonalization(payload);
            setSuccess("Personalização salva com sucesso!");

            initialValuesRef.current = {
                homeBackground,
                printsBackground,
                printsHeroDesktop,
                printsHeroMobile,
                containers: [...containers],
                socialLinks: { ...socialLinks },
            };

            isInitialLoad.current = true;
            setHasChanges(false);

            const updatedData = await getPersonalization();
            setHomeBackground(updatedData.homeBackground || "");
            setPrintsBackground(updatedData.printsBackground || "");
            setPrintsHeroDesktop(updatedData.printsHeroDesktop || "");
            setPrintsHeroMobile(updatedData.printsHeroMobile || "");

            if (updatedData.prints && updatedData.prints.length > 0) {
                const reconstructed = buildContainersFromPrints(updatedData.prints);
                setContainers(reconstructed);
            } else {
                setContainers([]);
            }

            if (updatedData.socialLinks) {
                setSocialLinks(prev => ({ ...prev, ...updatedData.socialLinks }));
            }
        } catch (err) {
            setError(err.message || "Falha ao salvar personalização.");
        } finally {
            setSaving(false);
            isSubmitting.current = false;
        }
    };

    // ============================================================
    // HELPERS
    // ============================================================
    function buildContainersFromPrints(prints) {
        if (!prints || prints.length === 0) return [];

        const sortedPrints = [...prints].sort((a, b) => a.position - b.position);
        const containers = [];
        let i = 0;
        let containerCounter = 0;

        const makeContainer = (type, imgs) => ({
            id: `container-${containerCounter++}`,
            type,
            images: imgs.map((img, idx) => ({
                id: img.id || `img-${Date.now()}-${idx}`,
                url: img.url,
                title: img.title || `Imagem ${idx + 1}`,
                caption: img.caption || "",
            })),
        });

        while (i < sortedPrints.length) {
            const layout = sortedPrints[i].layout || "half";

            if (layout === "half" && i + 1 < sortedPrints.length && sortedPrints[i + 1].layout === "half") {
                containers.push(makeContainer(layout, [sortedPrints[i], sortedPrints[i + 1]]));
                i += 2;
            } else if (layout === "third" && i + 2 < sortedPrints.length &&
                sortedPrints[i + 1].layout === "third" && sortedPrints[i + 2].layout === "third") {
                containers.push(makeContainer(layout, [sortedPrints[i], sortedPrints[i + 1], sortedPrints[i + 2]]));
                i += 3;
            } else {
                containers.push(makeContainer(layout, [sortedPrints[i]]));
                i += 1;
            }
        }

        return containers;
    }

    // ============================================================
    // LOADING
    // ============================================================
    if (loading) {
        return (
            <div className="personalization-page">
                <div className="personalization-loading">
                    <span>Carregando...</span>
                </div>
            </div>
        );
    }

    // ============================================================
    // RENDER
    // ============================================================
    return (
        <div className="personalization-page">
            {/* HEADER com botão salvar no topo */}
            <div className="personalization-header">
                <div className="personalization-header-left">
                    <h1>
                        <HiPhotograph size={28} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                        Personalização
                    </h1>
                    <p className="subtitle">Configure a aparência do seu portfólio</p>
                    {hasChanges && (
                        <div className="unsaved-badge">
                            <span className="unsaved-dot">●</span>
                            Alterações não salvas
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className={`btn-save-header ${!hasChanges ? 'btn-disabled' : ''}`}
                    disabled={!hasChanges || saving}
                    onClick={handleSubmit}
                >
                    {saving ? (
                        <>
                            <span className="spinner-small"></span>
                            Salvando...
                        </>
                    ) : (
                        <>
                            <FiSave size={16} />
                            Salvar
                        </>
                    )}
                </button>
            </div>

            {/* TABS */}
            <div className="personalization-tabs">
                <button
                    type="button"
                    className={`tab-btn ${activeTab === 'home' ? 'active' : ''}`}
                    onClick={() => setActiveTab('home')}
                >
                    <FiHome size={18} />
                    Home
                </button>
                <button
                    type="button"
                    className={`tab-btn ${activeTab === 'prints' ? 'active' : ''}`}
                    onClick={() => setActiveTab('prints')}
                >
                    <FiImage size={18} />
                    Prints
                </button>
                <button
                    type="button"
                    className={`tab-btn ${activeTab === 'social' ? 'active' : ''}`}
                    onClick={() => setActiveTab('social')}
                >
                    <FiLink size={18} />
                    Social
                </button>
            </div>

            {/* LAYOUT 2 COLUNAS: Preview | Config */}
            <div className="personalization-layout">
                {/* PREVIEW */}
                <div className="personalization-preview">
                    <PreviewPanel
                        page={activeTab}
                        homeBackground={homeBackground}
                        printsBackground={printsBackground}
                        printsHeroDesktop={printsHeroDesktop}
                        printsHeroMobile={printsHeroMobile}
                        containers={containers}
                        socialLinks={socialLinks}
                        projetos={projetos}
                    />
                </div>

                {/* CONFIG */}
                <form onSubmit={handleSubmit} className="config-form personalization-config">
                    <div className="config-content">
                        {activeTab === 'home' && (
                            <HomeTab
                                baseUrl={baseUrl()}
                                homeBackground={homeBackground}
                                setHomeBackground={setHomeBackground}
                            />
                        )}

                        {activeTab === 'prints' && (
                            <PrintsTab
                                baseUrl={baseUrl()}
                                printsBackground={printsBackground}
                                setPrintsBackground={setPrintsBackground}
                                printsHeroDesktop={printsHeroDesktop}
                                setPrintsHeroDesktop={setPrintsHeroDesktop}
                                printsHeroMobile={printsHeroMobile}
                                setPrintsHeroMobile={setPrintsHeroMobile}
                                containers={containers}
                                setContainers={setContainers}
                            />
                        )}

                        {activeTab === 'social' && (
                            <SocialTab
                                baseUrl={baseUrl()}
                                socialLinks={socialLinks}
                                setSocialLinks={setSocialLinks}
                            />
                        )}

                        {error && (
                            <div className="error-message">
                                <FiX size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="success-message">
                                <FiImage size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                                {success}
                            </div>
                        )}

                        {/* Botão salvar embaixo (mantido) */}
                        <button
                            type="submit"
                            className={`btn-save ${!hasChanges ? 'btn-disabled' : ''}`}
                            disabled={!hasChanges || saving}
                        >
                            {saving ? (
                                <>
                                    <span className="spinner-small"></span>
                                    Salvando...
                                </>
                            ) : (
                                <>
                                    <FiSave size={18} />
                                    {hasChanges ? 'Salvar Personalização' : 'Nenhuma alteração'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Helper pra evitar recalcular toda hora
function baseUrl() {
    return window.location.origin;
}

export default Personalization;