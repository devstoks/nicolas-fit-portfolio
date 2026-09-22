import { FiEye, FiRefreshCcw } from "react-icons/fi";
import PrintsHeroSection from "./PrintsHeroSection";
import PrintsBackgroundSection from "./PrintsBackgroundSection";
import PrintsContainersSection from "./PrintsContainersSection";

function PrintsTab({
    baseUrl,
    printsBackground,
    setPrintsBackground,
    printsHeroDesktop,
    setPrintsHeroDesktop,
    printsHeroMobile,
    setPrintsHeroMobile,
    containers,
    setContainers,
}) {
    return (
        <>
            <div className="personalization-main">
                

                <div className="personalization-config">
                    <div className="config-content">
                        <div className="prints-top-grid">
                            <PrintsHeroSection
                                printsHeroDesktop={printsHeroDesktop}
                                setPrintsHeroDesktop={setPrintsHeroDesktop}
                                printsHeroMobile={printsHeroMobile}
                                setPrintsHeroMobile={setPrintsHeroMobile}
                            />

                            <PrintsBackgroundSection
                                printsBackground={printsBackground}
                                setPrintsBackground={setPrintsBackground}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <PrintsContainersSection
                containers={containers}
                setContainers={setContainers}
            />
        </>
    );
}

export default PrintsTab;