import { useState } from "react";
import { FiMonitor, FiSmartphone } from "react-icons/fi";
import PreviewHome from "./PreviewHome";
import PreviewPrints from "./PreviewPrints";
import "./PreviewPanel.css";

function PreviewPanel({
    page,               // "home" | "prints" | "social"
    homeBackground,
    printsBackground,
    printsHeroDesktop,
    printsHeroMobile,
    containers,
    socialLinks,
    projetos,
}) {
    const [device, setDevice] = useState("desktop");
    const isMobile = device === "mobile";

    // Aba social → mostra o preview da home (último estado conhecido)
    const effectivePage = page === "social" ? "home" : page;

    return (
        <div className="preview-panel">
            {/* Toggle Desktop/Mobile */}
            <div className="preview-toggle">
                <button
                    type="button"
                    className={`preview-toggle-btn ${device === "desktop" ? "active" : ""}`}
                    onClick={() => setDevice("desktop")}
                >
                    <FiMonitor size={14} />
                    Desktop
                </button>
                <button
                    type="button"
                    className={`preview-toggle-btn ${device === "mobile" ? "active" : ""}`}
                    onClick={() => setDevice("mobile")}
                >
                    <FiSmartphone size={14} />
                    Mobile
                </button>
            </div>

            {/* Frame */}
            <div className={`preview-frame ${isMobile ? "preview-frame--mobile" : "preview-frame--desktop"}`}>
                <div className="preview-frame-content">
                    {effectivePage === "home" ? (
                        <PreviewHome
                            homeBackground={homeBackground}
                            socialLinks={socialLinks}
                            projetos={projetos}
                            forceMobile={isMobile}
                        />
                    ) : (
                        <PreviewPrints
                            printsBackground={printsBackground}
                            printsHeroDesktop={printsHeroDesktop}
                            printsHeroMobile={printsHeroMobile}
                            containers={containers}
                            socialLinks={socialLinks}
                            forceMobile={isMobile}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

export default PreviewPanel;