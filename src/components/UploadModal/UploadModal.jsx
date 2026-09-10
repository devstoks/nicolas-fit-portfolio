import { useState, useRef, useEffect } from "react";
import { uploadFile } from "../../services/api";
import { 
    FiImage, 
    FiGrid, 
    FiMaximize, 
    FiMinimize2, 
    FiLayout,
    FiPlus,
    FiX,
    FiCheck,
    FiUpload,
    FiTrash2
} from "react-icons/fi";
import { MdSwapHoriz } from "react-icons/md";
import "./UploadModal.css";

function UploadModal({ isOpen, onClose, onAddContainer, editContainer = null, validateFileSize = null }) {
    const [selectedLayout, setSelectedLayout] = useState("half");
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef(null);
    const replaceInputRef = useRef(null); // <-- NOVO REF PARA SUBSTITUIÇÃO
    const isEditMode = Boolean(editContainer);

    const layoutOptions = [
        { 
            value: "half", 
            label: "Half (1/2)", 
            icon: "▐▌",
            description: "2 imagens lado a lado",
            count: 2,
            countLabel: "2 imagens"
        },
        { 
            value: "wide", 
            label: "Wide (16:9)", 
            icon: "▀",
            description: "1 imagem panorâmica",
            count: 1,
            countLabel: "1 imagem"
        },
        { 
            value: "third", 
            label: "Third (1/3)", 
            icon: "▐▀▌",
            description: "3 imagens lado a lado",
            count: 3,
            countLabel: "3 imagens"
        },
        { 
            value: "full", 
            label: "Full", 
            icon: "█",
            description: "1 imagem em destaque",
            count: 1,
            countLabel: "1 imagem"
        },
    ];

    const currentLayout = layoutOptions.find(opt => opt.value === selectedLayout);
    const requiredCount = currentLayout?.count || 1;

    // ============================================================
    // PREENCHER DADOS DO CONTAINER PARA EDIÇÃO
    // ============================================================
    useEffect(() => {
        console.log("📦 EditContainer recebido:", editContainer);
        if (editContainer && isOpen) {
            setSelectedLayout(editContainer.type || "half");
            
            const images = editContainer.images || [];
            const previewUrls = images.map(img => {
                if (img.image && img.image.startsWith('http')) {
                    return img.image;
                }
                if (img.image && img.image.startsWith('/uploads/')) {
                    return `http://localhost:8080${img.image}`;
                }
                return img.image;
            });
            
            console.log("🖼️ Previews:", previewUrls);
            setPreviews(previewUrls);
            
            setSelectedFiles(images.map((img, index) => ({ 
                id: img.id,
                url: previewUrls[index] || img.image,
                isExisting: true,
                file: null,
                originalIndex: index
            })));
        }
    }, [editContainer, isOpen]);

    // Resetar modal quando fechar
    useEffect(() => {
        if (!isOpen) {
            resetModal();
        }
    }, [isOpen]);

    // ============================================================
    // HANDLE FILE SELECT COM VALIDAÇÃO DE TAMANHO
    // ============================================================
    const handleFileSelect = (event) => {
        const files = Array.from(event.target.files);
        if (!files.length) return;

        const validFiles = [];
        let hasError = false;

        for (const file of files) {
            if (validateFileSize) {
                if (!validateFileSize(file)) {
                    hasError = true;
                    continue;
                }
            } else {
                const MAX_SIZE = 5 * 1024 * 1024;
                if (file.size > MAX_SIZE) {
                    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
                    setError(`A imagem "${file.name}" tem ${sizeInMB}MB e excede o limite de 5MB.`);
                    hasError = true;
                    continue;
                }
            }
            validFiles.push(file);
        }

        if (hasError && validFiles.length === 0) {
            event.target.value = "";
            return;
        }

        if (validFiles.length === 0) {
            event.target.value = "";
            return;
        }

        const totalCurrent = selectedFiles.length;
        const remaining = requiredCount - totalCurrent;

        if (remaining === 0 && isEditMode) {
            const existingImages = selectedFiles.filter(f => f.isExisting);
            if (existingImages.length > 0) {
                const confirmMessage = `Todas as ${requiredCount} posições estão ocupadas. Deseja substituir uma imagem existente?`;
                if (!window.confirm(confirmMessage)) {
                    event.target.value = "";
                    return;
                }
                
                const firstExistingIndex = selectedFiles.findIndex(f => f.isExisting);
                if (firstExistingIndex !== -1) {
                    handleRemoveFile(firstExistingIndex);
                }
            }
        }

        const currentNonExisting = selectedFiles.filter(f => !f.isExisting).length;
        const newRemaining = requiredCount - (selectedFiles.length - currentNonExisting);
        const filesToAdd = validFiles.slice(0, newRemaining);

        const newFiles = filesToAdd.map(file => ({
            id: null,
            url: null,
            isExisting: false,
            file: file,
            originalIndex: null
        }));

        setSelectedFiles(prev => [...prev, ...newFiles]);

        filesToAdd.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviews(prev => [...prev, e.target.result]);
            };
            reader.readAsDataURL(file);
        });

        setError("");
        event.target.value = "";
    };

    const handleRemoveFile = (index) => {
        const fileToRemove = selectedFiles[index];
        
        if (fileToRemove?.isExisting) {
            if (!window.confirm("Remover esta imagem existente? Ela será substituída.")) {
                return;
            }
        }
        
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => prev.filter((_, i) => i !== index));
    };

    // ============================================================
    // HANDLE UPLOAD
    // ============================================================
    const handleUpload = async () => {
        console.log("🚀 Iniciando upload...");
        console.log("📋 selectedFiles:", selectedFiles);
        console.log("📊 requiredCount:", requiredCount);

        if (selectedFiles.length !== requiredCount) {
            setError(`Selecione exatamente ${requiredCount} imagem(ns) para o layout ${selectedLayout}.`);
            return;
        }

        setUploading(true);
        setError("");

        try {
            const uploadedUrls = [];

            for (const fileData of selectedFiles) {
                console.log("📄 Processando arquivo:", fileData);
                
                if (fileData.isExisting && fileData.url) {
                    let url = fileData.url;
                    if (url.startsWith('http://localhost:8080')) {
                        url = url.replace('http://localhost:8080', '');
                    }
                    uploadedUrls.push(url);
                } else if (fileData.file) {
                    if (validateFileSize && !validateFileSize(fileData.file)) {
                        throw new Error(`A imagem "${fileData.file.name}" excede o limite de tamanho.`);
                    }
                    const url = await uploadFile(fileData.file);
                    uploadedUrls.push(url);
                } else {
                    throw new Error("Dados da imagem inválidos.");
                }
            }
            
            console.log("✅ URLs carregadas:", uploadedUrls);
            
            const container = {
                id: isEditMode ? editContainer.id : `container-${Date.now()}`,
                type: selectedLayout,
                title: `${selectedLayout.toUpperCase()} Container`,
                images: uploadedUrls.map((url, index) => {
                    const existingImg = isEditMode && editContainer?.images && editContainer.images[index];
                    return {
                        id: existingImg?.id || `img-${Date.now()}-${index}`,
                        image: url,
                        title: `Imagem ${index + 1}`,
                        caption: existingImg?.caption || ""
                    };
                })
            };
            
            console.log("📦 Container final:", container);
            
            if (typeof onAddContainer === 'function') {
                onAddContainer(container);
                onClose();
                resetModal();
            } else {
                setError("Erro: função de adicionar container não disponível.");
                console.error('❌ onAddContainer não é uma função');
            }
        } catch (err) {
            console.error("❌ Erro no upload:", err);
            setError(err.message || "Falha ao enviar imagens. Tente novamente.");
        } finally {
            setUploading(false);
        }
    };

    const resetModal = () => {
        setSelectedFiles([]);
        setPreviews([]);
        setSelectedLayout("half");
        setError("");
        setUploading(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        if (replaceInputRef.current) {
            replaceInputRef.current.value = "";
        }
    };

    const handleClose = () => {
        console.log("🔒 Fechando modal de upload");
        resetModal();
        onClose();
    };

    const handleLayoutChange = (layout) => {
        const hasNewFiles = selectedFiles.some(f => !f.isExisting);
        if (hasNewFiles && selectedFiles.length > 0) {
            if (!window.confirm("Mudar o layout irá limpar as imagens selecionadas. Continuar?")) {
                return;
            }
            setSelectedFiles([]);
            setPreviews([]);
        }
        
        setSelectedLayout(layout);
        setError("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        if (replaceInputRef.current) {
            replaceInputRef.current.value = "";
        }
    };

    // ============================================================
    // FUNÇÃO DE SUBSTITUIÇÃO - CORRIGIDA
    // ============================================================
    const handleReplaceImage = (index) => {
        console.log("🔄 Substituindo imagem no índice:", index);
        
        // Dispara o clique no input de substituição
        if (replaceInputRef.current) {
            // Limpa o input antes de abrir
            replaceInputRef.current.value = "";
            // Dispara o clique
            replaceInputRef.current.click();
            // Guarda o índice para ser usado no onChange
            replaceInputRef.current.dataset.replaceIndex = index;
        }
    };

    // ============================================================
    // HANDLE REPLACE FILE SELECT
    // ============================================================
    const handleReplaceFileSelect = (event) => {
        const files = Array.from(event.target.files);
        if (!files.length) return;

        const file = files[0];
        const index = parseInt(event.target.dataset.replaceIndex || '0');
        
        console.log("📄 Arquivo selecionado para substituição:", file.name);
        console.log("📌 Índice:", index);
        
        // Valida o tamanho
        if (validateFileSize && !validateFileSize(file)) {
            event.target.value = "";
            return;
        }

        // Atualiza o arquivo existente
        setSelectedFiles(prev => {
            const newFiles = [...prev];
            if (newFiles[index]) {
                newFiles[index] = {
                    ...newFiles[index],
                    isExisting: false,
                    file: file,
                    url: null,
                    id: null
                };
            }
            return newFiles;
        });

        // Atualiza o preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreviews(prev => {
                const newPreviews = [...prev];
                if (newPreviews[index]) {
                    newPreviews[index] = e.target.result;
                }
                return newPreviews;
            });
        };
        reader.readAsDataURL(file);

        event.target.value = "";
        setError("");
    };

    if (!isOpen) return null;

    return (
        <div className="upload-modal-overlay" onClick={handleClose}>
            <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
                <div className="upload-modal-header">
                    <div className="upload-modal-title">
                        <FiImage size={24} color="#3b82f6" />
                        <h2>{isEditMode ? "Editar Container" : "Adicionar Container"}</h2>
                    </div>
                    <button className="modal-close-btn" onClick={handleClose}>
                        <FiX size={20} />
                    </button>
                </div>

                <div className="upload-modal-body">
                    {/* Seleção de Layout */}
                    <div className="upload-section">
                        <div className="upload-section-header">
                            <FiLayout size={18} />
                            <label className="upload-label">LAYOUT</label>
                        </div>
                        <div className="layout-grid">
                            {layoutOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`layout-card ${selectedLayout === option.value ? 'active' : ''}`}
                                    onClick={() => handleLayoutChange(option.value)}
                                >
                                    <div className="layout-icon-wrapper">
                                        <span className="layout-icon-large">{option.icon}</span>
                                    </div>
                                    <span className="layout-label-large">{option.label}</span>
                                    <span className="layout-description">{option.description}</span>
                                    <span className="layout-count-badge">
                                        <FiImage size={12} />
                                        {option.countLabel}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Status do upload */}
                    <div className="upload-section">
                        <div className="upload-status">
                            <div className="upload-status-left">
                                <FiImage size={16} color="#6b7280" />
                                <span className="upload-status-label">
                                    {selectedFiles.length} / {requiredCount} imagens selecionadas
                                </span>
                            </div>
                            <div className="upload-status-right">
                                {selectedFiles.length === requiredCount && (
                                    <span className="upload-status-complete">
                                        <FiCheck size={14} />
                                        Completo
                                    </span>
                                )}
                                {isEditMode && selectedFiles.some(f => f.isExisting) && (
                                    <span className="upload-status-existing">
                                        📷 {selectedFiles.filter(f => f.isExisting).length} existente(s)
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Upload Area */}
                        <div 
                            className={`upload-area ${previews.length > 0 ? 'has-preview' : ''}`}
                            onClick={() => {
                                if (selectedFiles.length < requiredCount) {
                                    fileInputRef.current?.click();
                                }
                            }}
                        >
                            {previews.length > 0 ? (
                                <div className={`previews-grid previews-grid--${selectedLayout}`}>
                                    {previews.map((preview, index) => {
                                        const fileData = selectedFiles[index];
                                        const isExisting = fileData?.isExisting || false;
                                        
                                        return (
                                            <div key={index} className="preview-card">
                                                <div className="preview-card-image-wrapper">
                                                    <img 
                                                        src={preview} 
                                                        alt={`Preview ${index + 1}`} 
                                                        className="preview-card-image" 
                                                        onError={(e) => {
                                                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%23f0f0f0"/%3E%3Ctext x="50" y="50" text-anchor="middle" dy=".3em" fill="%23999" font-family="sans-serif" font-size="12"%3EImagem%3C/text%3E%3C/svg%3E';
                                                        }}
                                                    />
                                                    <div className="preview-card-overlay">
                                                        <span className="preview-card-number">#{index + 1}</span>
                                                        {isExisting ? (
                                                            <>
                                                                <button 
                                                                    className="preview-card-replace"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        e.preventDefault();
                                                                        handleReplaceImage(index);
                                                                    }}
                                                                    title="Substituir imagem"
                                                                >
                                                                    <MdSwapHoriz size={16} />
                                                                </button>
                                                                <span className="preview-card-existing">
                                                                    <FiCheck size={12} />
                                                                    Existente
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <button 
                                                                className="preview-card-remove"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    e.preventDefault();
                                                                    handleRemoveFile(index);
                                                                }}
                                                                title="Remover imagem"
                                                            >
                                                                <FiTrash2 size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    {isExisting && (
                                                        <div className="preview-card-existing-badge">
                                                            📷 Existente
                                                        </div>
                                                    )}
                                                    {!isExisting && (
                                                        <div className="preview-card-new-badge">
                                                            ✨ Nova
                                                        </div>
                                                    )}
                                                </div>
                                                <span className="preview-card-label">
                                                    {isExisting ? `Imagem ${index + 1} (existente)` : `Imagem ${index + 1} (nova)`}
                                                </span>
                                            </div>
                                        );
                                    })}
                                    {previews.length < requiredCount && (
                                        <div 
                                            className="preview-card preview-card-placeholder"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (selectedFiles.length < requiredCount) {
                                                    fileInputRef.current?.click();
                                                }
                                            }}
                                        >
                                            <div className="preview-card-image-wrapper placeholder-wrapper">
                                                <FiPlus size={28} color="#94a3b8" />
                                                <span className="placeholder-text">
                                                    + {requiredCount - previews.length}
                                                </span>
                                            </div>
                                            <span className="preview-card-label">
                                                Adicionar mais
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div 
                                    className="upload-placeholder"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        fileInputRef.current?.click();
                                    }}
                                >
                                    <FiImage size={48} color="#94a3b8" />
                                    <p>Clique para selecionar {requiredCount} imagem(ns)</p>
                                    <span>
                                        <FiImage size={14} />
                                        PNG, JPG, WEBP até 5MB cada
                                    </span>
                                    {isEditMode && editContainer?.images?.length > 0 && (
                                        <span className="edit-info">
                                            <MdSwapHoriz size={14} />
                                            Clique em <strong>↺</strong> para substituir uma imagem existente
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                        
                        {/* Input para adicionar novas imagens */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden-input"
                            multiple
                        />
                        
                        {/* Input para substituir imagem existente */}
                        <input
                            ref={replaceInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleReplaceFileSelect}
                            className="hidden-input"
                            data-replace-index="0"
                        />
                    </div>

                    {error && (
                        <div className="upload-error">
                            <FiX size={16} />
                            {error}
                        </div>
                    )}
                </div>

                <div className="upload-modal-footer">
                    <button className="modal-btn modal-btn-secondary" onClick={handleClose}>
                        <FiX size={16} />
                        Cancelar
                    </button>
                    <button 
                        className="modal-btn modal-btn-primary" 
                        onClick={handleUpload}
                        disabled={selectedFiles.length !== requiredCount || uploading}
                    >
                        {uploading ? (
                            <>
                                <span className="spinner-small"></span>
                                {isEditMode ? "Atualizando Container..." : "Criando Container..."}
                            </>
                        ) : (
                            <>
                                <FiUpload size={18} />
                                {isEditMode 
                                    ? `Atualizar Container (${selectedFiles.length} imagens)`
                                    : `Criar Container (${selectedFiles.length} imagens)`
                                }
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UploadModal;