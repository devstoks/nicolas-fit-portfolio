import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import useEmblaCarousel from "embla-carousel-react";
import { useNavigate } from "react-router-dom";

import EditedImage from "../EditedImage/EditedImage";

import "./GalleryCarousel.css";

import arrowLeft from "../../assets/images/icons/arrow/arrow-left.svg";
import arrowRight from "../../assets/images/icons/arrow/arrow-right.svg";

const GAP_PX = 5;
const MIN_CARD_PX = 140;
const IDEAL_CARD_PX = 220;
const MAX_CARD_PX = 350;

// ============================================================
// NORMALIZA URL
// ============================================================

function getImageUrl(url) {
    if (!url) {
        return "/placeholder-image.png";
    }

    if (typeof url !== "string") {
        return "/placeholder-image.png";
    }

    if (
        url.startsWith("http://") ||
        url.startsWith("https://") ||
        url.startsWith("data:") ||
        url.startsWith("blob:")
    ) {
        return url;
    }

    if (
        url.includes("/assets/") ||
        url.includes("/src/")
    ) {
        return url;
    }

    if (url.startsWith("/")) {
        return `http://localhost:8080${url}`;
    }

    return `http://localhost:8080/${url}`;
}

// ============================================================
// CAPACIDADE
// ============================================================

function computeCapacity(
    availableWidth,
    cardSize
) {
    return Math.max(
        1,
        Math.floor(
            (availableWidth + GAP_PX) /
            (cardSize + GAP_PX)
        )
    );
}

// ============================================================
// LARGURA
// ============================================================

function widthForCount(
    availableWidth,
    count
) {
    const usableWidth =
        availableWidth -
        GAP_PX * (count - 1);

    const rawWidth =
        usableWidth / count;

    return Math.round(
        Math.min(
            MAX_CARD_PX,
            Math.max(
                MIN_CARD_PX,
                rawWidth
            )
        )
    );
}

// ============================================================
// LAYOUT
// ============================================================

function computeLayout(
    containerWidth,
    projectCount,
    forceMobile
) {
    if (
        forceMobile ||
        containerWidth <= 560
    ) {
        return {
            isStatic: false,

            cardWidth:
                widthForCount(
                    containerWidth,
                    1
                ),

            visibleCount: 1,
        };
    }

    const minCapacity =
        computeCapacity(
            containerWidth,
            MIN_CARD_PX
        );

    if (
        projectCount <=
        minCapacity
    ) {
        return {
            isStatic: true,

            cardWidth:
                widthForCount(
                    containerWidth,
                    projectCount
                ),

            visibleCount:
                projectCount,
        };
    }

    const idealCapacity =
        Math.max(
            1,
            computeCapacity(
                containerWidth,
                IDEAL_CARD_PX
            )
        );

    return {
        isStatic: false,

        cardWidth:
            widthForCount(
                containerWidth,
                idealCapacity
            ),

        visibleCount:
            idealCapacity,
    };
}

// ============================================================
// COMPONENT
// ============================================================

function GalleryCarousel({
    projetos,
    forceMobile = false,
}) {
    const navigate = useNavigate();

    const containerRef =
        useRef(null);

    const viewportRef =
        useRef(null);

    const [containerWidth, setContainerWidth] =
        useState(0);

    const projetosArray =
        Array.isArray(projetos)
            ? projetos
            : [];

    const [
        layoutState,
        setLayoutState,
    ] = useState(() => ({
        isStatic: true,
        cardWidth: 220,
        visibleCount: 1,
    }));

    const [
        emblaRef,
        emblaApi,
    ] = useEmblaCarousel({
        align: "start",
        containScroll: "trimSnaps",
        dragFree: false,
        loop: false,
        skipSnaps: false,
        watchDrag: true,
    });

    const [
        canScrollPrev,
        setCanScrollPrev,
    ] = useState(false);

    const [
        canScrollNext,
        setCanScrollNext,
    ] = useState(false);

    // ========================================================
    // LAYOUT
    // ========================================================

    const applyLayout =
        useCallback(() => {
            const container =
                containerRef.current;

            if (!container) {
                return;
            }

            const style =
                getComputedStyle(
                    container
                );

            const paddingLeft =
                parseFloat(
                    style.paddingLeft
                ) || 0;

            const paddingRight =
                parseFloat(
                    style.paddingRight
                ) || 0;

            const width =
                container.clientWidth -
                paddingLeft -
                paddingRight;

            setContainerWidth(
                width
            );

            const projectCount =
                projetosArray.length;

            if (
                projectCount === 0
            ) {
                return;
            }

            const {
                isStatic,
                cardWidth,
                visibleCount,
            } =
                computeLayout(
                    width,
                    projectCount,
                    forceMobile
                );

            container.style.setProperty(
                "--gc-card-width",
                `${cardWidth}px`
            );

            container.style.setProperty(
                "--gc-gap",
                `${GAP_PX}px`
            );

            setLayoutState(
                (prev) => {
                    if (
                        prev.isStatic ===
                        isStatic &&
                        prev.cardWidth ===
                        cardWidth &&
                        prev.visibleCount ===
                        visibleCount
                    ) {
                        return prev;
                    }

                    return {
                        isStatic,
                        cardWidth,
                        visibleCount,
                    };
                }
            );

            if (emblaApi) {
                setTimeout(() => {
                    emblaApi.reInit({
                        align: "start",

                        containScroll:
                            "trimSnaps",

                        dragFree:
                            false,

                        loop: false,

                        skipSnaps:
                            false,

                        watchDrag:
                            !isStatic,
                    });
                }, 50);
            }
        }, [
            projetosArray.length,
            emblaApi,
            forceMobile,
        ]);

    useLayoutEffect(() => {
        const container =
            containerRef.current;

        if (!container) {
            return;
        }

        applyLayout();

        let resizeTimeout;

        const observer =
            new ResizeObserver(
                () => {
                    clearTimeout(
                        resizeTimeout
                    );

                    resizeTimeout =
                        setTimeout(
                            applyLayout,
                            50
                        );
                }
            );

        observer.observe(
            container
        );

        return () => {
            observer.disconnect();

            clearTimeout(
                resizeTimeout
            );
        };
    }, [applyLayout]);

    useEffect(() => {
        if (
            emblaApi &&
            containerWidth > 0
        ) {
            emblaApi.reInit({
                align: "start",

                containScroll:
                    "trimSnaps",

                dragFree: false,

                loop: false,

                skipSnaps: false,

                watchDrag:
                    !layoutState.isStatic,
            });
        }
    }, [
        containerWidth,
        emblaApi,
        layoutState.isStatic,
    ]);

    // ========================================================
    // BOTÕES
    // ========================================================

    const updateButtons =
        useCallback(() => {
            if (!emblaApi) {
                return;
            }

            setCanScrollPrev(
                emblaApi.canScrollPrev()
            );

            setCanScrollNext(
                emblaApi.canScrollNext()
            );
        }, [emblaApi]);

    // ========================================================
    // CLICK
    // ========================================================

    const handleCardClick =
        useCallback(
            (projetoId) => {
                if (forceMobile) {
                    return;
                }

                navigate(
                    `/project/${projetoId}`
                );
            },
            [
                navigate,
                forceMobile,
            ]
        );

    // ========================================================
    // EMBLA
    // ========================================================

    useEffect(() => {
        if (!emblaApi) {
            return;
        }

        updateButtons();

        emblaApi.on(
            "select",
            updateButtons
        );

        emblaApi.on(
            "reInit",
            updateButtons
        );

        return () => {
            emblaApi.off(
                "select",
                updateButtons
            );

            emblaApi.off(
                "reInit",
                updateButtons
            );
        };
    }, [
        emblaApi,
        updateButtons,
    ]);

    // ========================================================
    // NAVEGAÇÃO
    // ========================================================

    const scrollPrev =
        useCallback(() => {
            if (
                canScrollPrev
            ) {
                emblaApi?.scrollPrev();
            }
        }, [
            emblaApi,
            canScrollPrev,
        ]);

    const scrollNext =
        useCallback(() => {
            if (
                canScrollNext
            ) {
                emblaApi?.scrollNext();
            }
        }, [
            emblaApi,
            canScrollNext,
        ]);

    const setViewportRefs =
        useCallback(
            (node) => {
                viewportRef.current =
                    node;

                emblaRef(node);
            },
            [emblaRef]
        );

    // ========================================================
    // ESTADO VAZIO
    // ========================================================

    if (
        projetosArray.length ===
        0
    ) {
        return (
            <section className="gallery-carousel">
                <h2 className="gallery-title">
                    Check out my projects:
                </h2>

                <p className="gallery-empty">
                    No projects available
                    yet.
                </p>
            </section>
        );
    }

    const isStatic =
        layoutState.isStatic;

    const isMobileViewport =
        forceMobile ||
        window.innerWidth <= 560;

    const showArrows =
        (!isStatic ||
            isMobileViewport) &&
        projetosArray.length > 1;

    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section className="gallery-carousel">
            <h2 className="gallery-title">
                Check out my projects:
            </h2>

            <div
                ref={containerRef}
                className={`gallery-container${isStatic
                        ? " gallery-container--no-loop"
                        : ""
                    }`}
            >
                <div
                    className="gallery-viewport"
                    ref={
                        setViewportRefs
                    }
                >
                    <div className="gallery-slides">
                        {projetosArray.map(
                            (projeto) => (
                                <div
                                    key={
                                        projeto.id
                                    }
                                    className="gallery-slide"
                                >
                                    <div
                                        className="gallery-card"
                                        role="button"
                                        tabIndex={
                                            0
                                        }
                                        onClick={() =>
                                            handleCardClick(
                                                projeto.id
                                            )
                                        }
                                        onKeyDown={(
                                            event
                                        ) => {
                                            if (
                                                event.key ===
                                                "Enter" ||
                                                event.key ===
                                                " "
                                            ) {
                                                event.preventDefault();

                                                handleCardClick(
                                                    projeto.id
                                                );
                                            }
                                        }}
                                    >
                                        <div className="gallery-card-image-wrapper">
                                            <EditedImage
                                                src={getImageUrl(projeto.thumbnail)}
                                                alt={projeto.title}
                                                editParams={
                                                    projeto.thumbnailEditParams
                                                }
                                                className="gallery-card-img"
                                                draggable={false}
                                            />
                                        </div>

                                        <p className="gallery-card-title">
                                            {
                                                projeto.title
                                            }
                                        </p>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>

                {showArrows && (
                    <>
                        <button
                            type="button"
                            className={`gallery-arrow gallery-arrow-prev ${!canScrollPrev
                                    ? "gallery-arrow-disabled"
                                    : ""
                                }`}
                            onClick={
                                scrollPrev
                            }
                            disabled={
                                !canScrollPrev
                            }
                            aria-label="Previous projects"
                        >
                            <img
                                src={
                                    arrowLeft
                                }
                                alt=""
                                draggable={
                                    false
                                }
                            />
                        </button>

                        <button
                            type="button"
                            className={`gallery-arrow gallery-arrow-next ${!canScrollNext
                                    ? "gallery-arrow-disabled"
                                    : ""
                                }`}
                            onClick={
                                scrollNext
                            }
                            disabled={
                                !canScrollNext
                            }
                            aria-label="Next projects"
                        >
                            <img
                                src={
                                    arrowRight
                                }
                                alt=""
                                draggable={
                                    false
                                }
                            />
                        </button>
                    </>
                )}
            </div>
        </section>
    );
}

export default GalleryCarousel;