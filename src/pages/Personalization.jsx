import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { uploadFile } from "../services/api";
import { getPersonalization, savePersonalization } from "../services/personalizationApi";
import { 
    FiHome, 
    FiImage, 
    FiLink, 
    FiUpload, 
    FiRefreshCw, 
    FiTrash2,
    FiPlus,
    FiX,
    FiSave,
    FiInstagram,
    FiTwitter,
    FiMail,
    FiGithub,
    FiLinkedin,
    FiYoutube,
    FiEye,
    FiRefreshCcw
} from "react-icons/fi";
import { MdPhotoSizeSelectLarge } from "react-icons/md";
import { HiPhotograph } from "react-icons/hi";
import "./Personalization.css";

function Personalization() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [activeTab, setActiveTab] = useState("home");

    // ============================================================
    // HOME
    // ============================================================
    const [homeBackground, setHomeBackground] = useState("");

    // ============================================================
    // PRINTS
    // ============================================================
    const [printsBackground, setPrintsBackground] = useState("");
    const [printsHero, setPrintsHero] = useState("");
    const [containers, setContainers] = useState([]);

    // ============================================================
    // SOCIAL
    // ============================================================
    const [socialLinks, setSocialLinks] = useState({
        instagram: "",
        twitter: "",
        email: "",
        github: "",
        linkedin: "",
        youtube: "",
    });

    // ============================================================
    // REFS PARA SCROLL
    // ============================================================
    const containersListRef = useRef(null);
    const lastContainerRef = useRef(null);

    // ============================================================
    // ESTADO PARA DETECTAR MUDANÇAS
    // ============================================================
    const [hasChanges, setHasChanges] = useState(false);
    const initialValuesRef = useRef({
        homeBackground: "",
        printsBackground: "",
        printsHero: "",
        containers: [],
        socialLinks: {},
    });
    const isInitialLoad = useRef(true);
    const isSubmitting = useRef(false);

    // ============================================================
    // FUNÇÃO PARA COMPARAR MUDANÇAS
    // ============================================================
    const checkForChanges = () => {
        // Se ainda está carregando, não verifica
        if (loading) return false;

        const currentValues = {
            homeBackground,
            printsBackground,
            printsHero,
            containers,
            socialLinks,
        };

        const initial = initialValuesRef.current;

        // Comparação profunda para containers
        const containersEqual = JSON.stringify(containers) === JSON.stringify(initial.containers);
        const socialEqual = JSON.stringify(socialLinks) === JSON.stringify(initial.socialLinks);

        const hasHomeChanged = homeBackground !== initial.homeBackground;
        const hasPrintsBgChanged = printsBackground !== initial.printsBackground;
        const hasPrintsHeroChanged = printsHero !== initial.printsHero;
        const hasContainersChanged = !containersEqual;
        const hasSocialChanged = !socialEqual;

        return hasHomeChanged ||
            hasPrintsBgChanged ||
            hasPrintsBgChanged ||
            hasPrintsHeroChanged ||
            hasContainersChanged ||
            hasSocialChanged;
    };

    // ============================================================
    // DETECTAR MUDANÇAS EM TEMPO REAL
    // ============================================================
    useEffect(() => {
        // Ignora a primeira execução (carregamento inicial)
        if (isInitialLoad.current) {
            isInitialLoad.current = false;
            return;
        }

        // Só detecta mudanças se não estiver carregando
        if (!loading) {
            const hasChangesDetected = checkForChanges();
            setHasChanges(hasChangesDetected);
        }
    }, [
        homeBackground,
        printsBackground,
        printsHero,
        containers,
        socialLinks,
        loading
    ]);

    // ============================================================
    // PROTEÇÃO CONTRA SAÍDA DA PÁGINA
    // ============================================================
    useEffect(() => {
        // Função que previne o fechamento da página
        const handleBeforeUnload = (e) => {
            if (hasChanges && !isSubmitting.current) {
                e.preventDefault();
                e.returnValue = "Você tem alterações não salvas. Tem certeza que deseja sair?";
                return e.returnValue;
            }
        };

        // Função para bloquear navegação dentro do app
        const handleBlockNavigation = (e) => {
            if (hasChanges && !isSubmitting.current) {
                const confirmMessage = "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.";
                if (!window.confirm(confirmMessage)) {
                    // Impede a navegação
                    throw new Error("Navegação bloqueada pelo usuário");
                }
            }
        };

        // Adiciona o listener para fechamento da página
        window.addEventListener("beforeunload", handleBeforeUnload);

        // Intercepta navegação do React Router
        const unblock = navigate && hasChanges && !isSubmitting.current
            ? navigate((location) => {
                const confirmMessage = "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.";
                if (!window.confirm(confirmMessage)) {
                    // Cancela a navegação
                    return false;
                }
                return true;
            })
            : null;

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            if (unblock) {
                unblock();
            }
        };
    }, [hasChanges, navigate]);

    // ============================================================
    // FUNÇÃO PARA RECONSTRUIR CONTAINERS A PARTIR DOS PRINTS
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
                caption: img.caption || ""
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
    // CARREGAR DADOS
    // ============================================================
    useEffect(() => {
        const fetchPersonalization = async () => {
            try {
                const data = await getPersonalization();
                
                const newHomeBackground = data.homeBackground || "";
                const newPrintsBackground = data.printsBackground || "";
                const newPrintsHero = data.printsHero || "";
                const newSocialLinks = data.socialLinks || {};

                setHomeBackground(newHomeBackground);
                setPrintsBackground(newPrintsBackground);
                setPrintsHero(newPrintsHero);

                let newContainers = [];
                if (data.prints && data.prints.length > 0) {
                    newContainers = buildContainersFromPrints(data.prints);
                }
                setContainers(newContainers);

                setSocialLinks(prev => ({ ...prev, ...newSocialLinks }));

                // Guarda valores iniciais para comparação
                initialValuesRef.current = {
                    homeBackground: newHomeBackground,
                    printsBackground: newPrintsBackground,
                    printsHero: newPrintsHero,
                    containers: newContainers,
                    socialLinks: newSocialLinks,
                };

                // Reseta o flag de carregamento inicial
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
    // HANDLERS
    // ============================================================
    const handleImageUpload = async (event, setImageState) => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const url = await uploadFile(file);
            setImageState(url);
            setError("");
        } catch (err) {
            setError("Falha ao enviar imagem.");
            console.error(err);
        }
    };

    const handleSocialChange = (key, value) => {
        setSocialLinks(prev => ({ ...prev, [key]: value }));
    };

    // ============================================================
    // CONTAINERS - PRINTS COM LIMITES
    // ============================================================
    const getMaxImages = (type) => {
        switch (type) {
            case 'half': return 2;
            case 'wide': return 1;
            case 'third': return 3;
            case 'full': return 1;
            default: return 2;
        }
    };

    // ============================================================
    // ADICIONAR CONTAINER COM SCROLL AUTOMÁTICO
    // ============================================================
    const handleAddContainer = () => {
        const newContainer = {
            id: `container-${Date.now()}`,
            type: "half",
            images: []
        };
        
        setContainers(prev => [...prev, newContainer]);

        // Scroll para o último container após o render
        setTimeout(() => {
            if (lastContainerRef.current) {
                lastContainerRef.current.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }
        }, 100);
    };

    const handleRemoveContainer = (containerId) => {
        setContainers(prev => prev.filter(c => c.id !== containerId));
    };

    const handleContainerTypeChange = (containerId, type) => {
        setContainers(prev =>
            prev.map(c => {
                if (c.id === containerId) {
                    const maxImages = getMaxImages(type);
                    const images = c.images.slice(0, maxImages);
                    return { ...c, type, images };
                }
                return c;
            })
        );
    };

    const handleAddImageToContainer = (containerId) => {
        const container = containers.find(c => c.id === containerId);
        if (!container) return;

        const maxImages = getMaxImages(container.type);
        if (container.images.length >= maxImages) {
            setError(`Este container só pode ter ${maxImages} imagem(ns).`);
            return;
        }

        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const url = await uploadFile(file);
                setContainers(prev =>
                    prev.map(c =>
                        c.id === containerId
                            ? {
                                ...c,
                                images: [
                                    ...c.images,
                                    {
                                        id: `img-${Date.now()}`,
                                        url: url,
                                        title: file.name,
                                        caption: ""
                                    }
                                ]
                            }
                            : c
                    )
                );
                setError("");
            } catch (err) {
                setError("Falha ao fazer upload da imagem.");
                console.error(err);
            }
        };
        input.click();
    };

    const handleRemoveImageFromContainer = (containerId, imageId) => {
        setContainers(prev =>
            prev.map(c =>
                c.id === containerId
                    ? {
                        ...c,
                        images: c.images.filter(img => img.id !== imageId)
                    }
                    : c
            )
        );
    };

    const handleImageCaptionChange = (containerId, imageId, caption) => {
        setContainers(prev =>
            prev.map(c =>
                c.id === containerId
                    ? {
                        ...c,
                        images: c.images.map(img =>
                            img.id === imageId ? { ...img, caption } : img
                        )
                    }
                    : c
            )
        );
    };

    const handleImageTitleChange = (containerId, imageId, title) => {
        setContainers(prev =>
            prev.map(c =>
                c.id === containerId
                    ? {
                        ...c,
                        images: c.images.map(img =>
                            img.id === imageId ? { ...img, title } : img
                        )
                    }
                    : c
            )
        );
    };

    // ============================================================
    // FUNÇÃO PARA REMOVER HERO
    // ============================================================
    const handleRemoveHero = () => {
        if (window.confirm('Tem certeza que deseja remover o Hero dos Prints?')) {
            setPrintsHero('');
        }
    };

    // ============================================================
    // SUBMIT - Salvar Personalização
    // ============================================================
    const handleSubmit = async (event) => {
        event.preventDefault();
        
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
                printsHero: printsHero || "",
                prints: prints,
                socialLinks: socialLinks,
            };

            await savePersonalization(payload);
            setSuccess("Personalização salva com sucesso!");

            // Atualiza valores iniciais
            initialValuesRef.current = {
                homeBackground,
                printsBackground,
                printsHero,
                containers: [...containers],
                socialLinks: { ...socialLinks },
            };

            // Reseta o flag de carregamento inicial
            isInitialLoad.current = true;
            setHasChanges(false);

            // Recarrega dados para garantir consistência
            const updatedData = await getPersonalization();
            setHomeBackground(updatedData.homeBackground || "");
            setPrintsBackground(updatedData.printsBackground || "");
            setPrintsHero(updatedData.printsHero || "");

            if (updatedData.prints && updatedData.prints.length > 0) {
                const reconstructed = buildContainersFromPrints(updatedData.prints);
                setContainers(reconstructed);
            } else {
                setContainers([]);
            }

            if (updatedData.socialLinks) {
                setSocialLinks(prev => ({ ...prev, ...updatedData.socialLinks }));
            }

            setTimeout(() => {
                const iframe = document.querySelector('.preview-iframe');
                if (iframe) {
                    iframe.src = iframe.src;
                }
            }, 500);
        } catch (err) {
            setError(err.message || "Falha ao salvar personalização.");
        } finally {
            setSaving(false);
            isSubmitting.current = false;
        }
    };

    if (loading) {
        return (
            <div className="personalization-page">
                <div className="personalization-loading">
                    <span>Carregando...</span>
                </div>
            </div>
        );
    }

    const baseUrl = window.location.origin;

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        if (url.startsWith('/')) {
            return `http://localhost:8080${url}`;
        }
        return url;
    };

    return (
        <div className="personalization-page">
            <div className="personalization-header">
                <h1>
                    <HiPhotograph size={28} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Personalização
                </h1>
                <p className="subtitle">Configure a aparência do seu portfólio</p>
                {/* Indicador de alterações não salvas - só mostra se houver mudanças reais E não estiver carregando */}
                {!loading && hasChanges && (
                    <div className="unsaved-badge">
                        <span className="unsaved-dot">●</span>
                        Alterações não salvas
                    </div>
                )}
            </div>

            {/* TABS - Topo */}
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

            {/* CONTEÚDO PRINCIPAL - Preview e Configurações lado a lado */}
            <div className="personalization-main">
                {/* Preview */}
                <div className="personalization-preview">
                    <div className="preview-toolbar">
                        <span className="preview-url">
                            <FiEye size={14} style={{ marginRight: '6px' }} />
                            {baseUrl}{activeTab === 'home' ? '/' : '/prints'}
                        </span>
                        <button
                            type="button"
                            className="preview-refresh"
                            onClick={() => {
                                const iframe = document.querySelector('.preview-iframe');
                                if (iframe) {
                                    iframe.src = iframe.src;
                                }
                            }}
                        >
                            <FiRefreshCcw size={16} />
                        </button>
                    </div>
                    <div className="preview-frame-wrapper">
                        <iframe
                            className="preview-iframe"
                            src={`${baseUrl}${activeTab === 'home' ? '/' : '/prints'}`}
                            title="Preview do Site"
                            sandbox="allow-scripts allow-same-origin allow-forms"
                        />
                    </div>
                    <div className="preview-info">
                        <p>
                            {activeTab === 'home'
                                ? 'Visualização da página inicial com as alterações aplicadas.'
                                : activeTab === 'prints'
                                    ? 'Visualização da página de prints com as alterações aplicadas.'
                                    : 'Visualização da página atual.'}
                        </p>
                    </div>
                </div>

                {/* Configurações */}
                <div className="personalization-config">
                    <form onSubmit={handleSubmit} className="config-form">
                        {/* TAB HOME */}
                        {activeTab === 'home' && (
                            <div className="config-content">
                                <div className="control-group">
                                    <label>Background da Home</label>
                                    <div className="image-preview-small">
                                        {homeBackground ? (
                                            <img src={getImageUrl(homeBackground)} alt="Home Background" />
                                        ) : (
                                            <div className="empty-preview">
                                                <MdPhotoSizeSelectLarge size={32} color="#d1d5db" />
                                                <span>Nenhum background</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="image-actions">
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => document.getElementById('home-bg-upload')?.click()}
                                        >
                                            <FiUpload size={14} />
                                            Upload
                                        </button>
                                        {homeBackground && (
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={() => setHomeBackground("")}
                                            >
                                                <FiTrash2 size={14} />
                                                Remover
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        id="home-bg-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, setHomeBackground)}
                                        className="hidden-input"
                                    />
                                </div>
                            </div>
                        )}

                        {/* TAB PRINTS */}
                        {activeTab === 'prints' && (
                            <div className="config-content prints-config">
                                {/* Hero dos Prints */}
                                <div className="control-group hero-prints-group">
                                    <label>
                                        <FiImage size={16} style={{ marginRight: '4px' }} />
                                        Hero dos Prints
                                    </label>
                                    <p className="field-hint">Imagem de destaque no topo da página Prints</p>
                                    
                                    {printsHero ? (
                                        <div className="hero-prints-preview">
                                            <div className="hero-prints-image-wrapper">
                                                <img 
                                                    src={getImageUrl(printsHero)} 
                                                    alt="Hero dos Prints" 
                                                    className="hero-prints-image"
                                                />
                                                <div className="hero-prints-badge">
                                                    <FiImage size={12} style={{ marginRight: '4px' }} />
                                                    HERO PRINTS
                                                </div>
                                            </div>
                                            <div className="hero-prints-actions">
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={() => document.getElementById('prints-hero-upload')?.click()}
                                                >
                                                    <FiRefreshCw size={14} />
                                                    Reupar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-danger"
                                                    onClick={handleRemoveHero}
                                                >
                                                    <FiTrash2 size={14} />
                                                    Remover
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="hero-prints-empty">
                                            <div className="hero-prints-empty-content">
                                                <MdPhotoSizeSelectLarge size={48} color="#d1d5db" />
                                                <p>Nenhum Hero selecionado</p>
                                                <button
                                                    type="button"
                                                    className="btn-primary"
                                                    onClick={() => document.getElementById('prints-hero-upload')?.click()}
                                                >
                                                    <FiUpload size={16} />
                                                    Upload Hero
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    
                                    <input
                                        id="prints-hero-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, setPrintsHero)}
                                        className="hidden-input"
                                    />
                                </div>

                                {/* Background dos Prints */}
                                <div className="control-group">
                                    <label>Background dos Prints</label>
                                    <div className="image-preview-small">
                                        {printsBackground ? (
                                            <img src={getImageUrl(printsBackground)} alt="Prints Background" />
                                        ) : (
                                            <div className="empty-preview">
                                                <MdPhotoSizeSelectLarge size={32} color="#d1d5db" />
                                                <span>Nenhum background</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="image-actions">
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => document.getElementById('prints-bg-upload')?.click()}
                                        >
                                            <FiUpload size={14} />
                                            Upload
                                        </button>
                                        {printsBackground && (
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={() => setPrintsBackground("")}
                                            >
                                                <FiTrash2 size={14} />
                                                Remover
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        id="prints-bg-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, setPrintsBackground)}
                                        className="hidden-input"
                                    />
                                </div>

                                {/* Containers */}
                                <div className="control-group containers-group">
                                    <div className="containers-header">
                                        <label>
                                            <FiImage size={16} style={{ marginRight: '4px' }} />
                                            Containers de Imagens
                                        </label>
                                        <button
                                            type="button"
                                            className="btn-add-container"
                                            onClick={handleAddContainer}
                                        >
                                            <FiPlus size={14} />
                                            Adicionar Container
                                        </button>
                                    </div>
                                    <div 
                                        className="containers-list-scroll" 
                                        ref={containersListRef}
                                    >
                                        {containers.map((container, index) => {
                                            const maxImages = getMaxImages(container.type);
                                            const isFull = container.images.length >= maxImages;
                                            const isLast = index === containers.length - 1;

                                            return (
                                                <div 
                                                    key={container.id} 
                                                    className="container-item"
                                                    ref={isLast ? lastContainerRef : null}
                                                >
                                                    <div className="container-item-header">
                                                        <div className="container-type-info">
                                                            <select
                                                                value={container.type}
                                                                onChange={(e) => handleContainerTypeChange(container.id, e.target.value)}
                                                                className="container-type-select"
                                                            >
                                                                <option value="half">Half (2 imagens)</option>
                                                                <option value="wide">Wide (1 imagem)</option>
                                                                <option value="third">Third (3 imagens)</option>
                                                                <option value="full">Full (1 imagem)</option>
                                                            </select>
                                                            <span className="image-count">
                                                                {container.images.length} / {maxImages} imagens
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="btn-danger btn-small"
                                                            onClick={() => handleRemoveContainer(container.id)}
                                                        >
                                                            <FiX size={14} />
                                                        </button>
                                                    </div>
                                                    <div className="container-images-grid">
                                                        {container.images.map((img) => (
                                                            <div key={img.id} className="container-image-item">
                                                                <div className="container-image-preview">
                                                                    {img.url ? (
                                                                        <img src={getImageUrl(img.url)} alt={img.title} />
                                                                    ) : (
                                                                        <div className="empty-preview">
                                                                            <FiImage size={20} color="#d1d5db" />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <input
                                                                    type="text"
                                                                    value={img.title || ""}
                                                                    onChange={(e) => handleImageTitleChange(container.id, img.id, e.target.value)}
                                                                    placeholder="Título"
                                                                    className="image-input"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={img.caption || ""}
                                                                    onChange={(e) => handleImageCaptionChange(container.id, img.id, e.target.value)}
                                                                    placeholder="Descrição"
                                                                    className="image-input"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    className="btn-danger btn-small"
                                                                    onClick={() => handleRemoveImageFromContainer(container.id, img.id)}
                                                                >
                                                                    <FiX size={12} />
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {!isFull && (
                                                            <button
                                                                type="button"
                                                                className="btn-add-image"
                                                                onClick={() => handleAddImageToContainer(container.id)}
                                                            >
                                                                <FiPlus size={20} />
                                                                Adicionar ({container.images.length}/{maxImages})
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {containers.length === 0 && (
                                            <div className="empty-state">
                                                <FiImage size={32} color="#d1d5db" style={{ marginBottom: '8px' }} />
                                                <p>Nenhum container. Clique em "Adicionar Container" para começar.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB SOCIAL */}
                        {activeTab === 'social' && (
                            <div className="config-content social-config">
                                <div className="control-group">
                                    <label>
                                        <FiLink size={16} style={{ marginRight: '4px' }} />
                                        Redes Sociais
                                    </label>
                                    <p className="field-hint">Deixe em branco para ocultar a rede social.</p>
                                    <div className="social-inputs">
                                        <div className="social-input-wrapper">
                                            <FiInstagram size={18} className="social-icon" color="#E4405F" />
                                            <input
                                                type="url"
                                                value={socialLinks.instagram || ""}
                                                onChange={(e) => handleSocialChange('instagram', e.target.value)}
                                                placeholder="Instagram"
                                                className="social-input"
                                            />
                                        </div>
                                        <div className="social-input-wrapper">
                                            <FiTwitter size={18} className="social-icon" color="#1DA1F2" />
                                            <input
                                                type="url"
                                                value={socialLinks.twitter || ""}
                                                onChange={(e) => handleSocialChange('twitter', e.target.value)}
                                                placeholder="Twitter/X"
                                                className="social-input"
                                            />
                                        </div>
                                        <div className="social-input-wrapper">
                                            <FiMail size={18} className="social-icon" color="#EA4335" />
                                            <input
                                                type="email"
                                                value={socialLinks.email || ""}
                                                onChange={(e) => handleSocialChange('email', e.target.value)}
                                                placeholder="Email"
                                                className="social-input"
                                            />
                                        </div>
                                        <div className="social-input-wrapper">
                                            <FiGithub size={18} className="social-icon" color="#181717" />
                                            <input
                                                type="url"
                                                value={socialLinks.github || ""}
                                                onChange={(e) => handleSocialChange('github', e.target.value)}
                                                placeholder="GitHub"
                                                className="social-input"
                                            />
                                        </div>
                                        <div className="social-input-wrapper">
                                            <FiLinkedin size={18} className="social-icon" color="#0A66C2" />
                                            <input
                                                type="url"
                                                value={socialLinks.linkedin || ""}
                                                onChange={(e) => handleSocialChange('linkedin', e.target.value)}
                                                placeholder="LinkedIn"
                                                className="social-input"
                                            />
                                        </div>
                                        <div className="social-input-wrapper">
                                            <FiYoutube size={18} className="social-icon" color="#FF0000" />
                                            <input
                                                type="url"
                                                value={socialLinks.youtube || ""}
                                                onChange={(e) => handleSocialChange('youtube', e.target.value)}
                                                placeholder="YouTube"
                                                className="social-input"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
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
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Personalization;