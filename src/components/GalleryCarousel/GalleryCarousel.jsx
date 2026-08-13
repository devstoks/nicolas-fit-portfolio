import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useNavigate } from "react-router-dom";
import "./GalleryCarousel.css";

const GAP_PX = 5;
const MIN_CARD_PX = 140;
const IDEAL_CARD_PX = 220;
const MAX_CARD_PX = 350;

function getPeekPx(containerWidth) {
  if (containerWidth <= 560) return 0;
  if (containerWidth <= 900) return 20;
  if (containerWidth <= 1400) return 40;
  return 60;
}

function computeCapacity(availableWidth, cardSize) {
  return Math.max(1, Math.floor((availableWidth + GAP_PX) / (cardSize + GAP_PX)));
}

function widthForCount(containerWidth, count, peek) {
  const usableWidth = containerWidth - peek * 2 - GAP_PX * (count - 1);
  const rawWidth = usableWidth / count;
  return Math.round(Math.min(MAX_CARD_PX, Math.max(MIN_CARD_PX, rawWidth)));
}

function computeLayout(containerWidth, projectCount) {
  const peek = getPeekPx(containerWidth);
  
  if (containerWidth <= 560) {
    const carouselCardWidth = widthForCount(containerWidth, 1, 0);
    return {
      isStatic: false,
      cardWidth: carouselCardWidth,
    };
  }
  
  const minCapacity = computeCapacity(containerWidth, MIN_CARD_PX);
  const fitsInMin = projectCount <= minCapacity;
  
  if (fitsInMin) {
    const staticCardWidth = widthForCount(containerWidth, Math.max(1, projectCount), 0);
    return {
      isStatic: true,
      cardWidth: staticCardWidth,
    };
  }
  
  const carouselCapacity = Math.max(1, computeCapacity(containerWidth - peek * 2, IDEAL_CARD_PX));
  const carouselCardWidth = widthForCount(containerWidth, carouselCapacity, peek);
  
  return {
    isStatic: false,
    cardWidth: carouselCardWidth,
  };
}

function GalleryCarousel({ projetos }) {
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const viewportRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  const projetosArray = Array.isArray(projetos) ? projetos : [];

  const [layoutState, setLayoutState] = useState(() => {
    return { isStatic: true, cardWidth: 220 };
  });

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: false,
    loop: false,
    skipSnaps: false,
    watchDrag: true,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // ------------------------------------------------------------
  // LAYOUT
  // ------------------------------------------------------------
  const applyLayout = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    setContainerWidth(width);
    
    const projectCount = projetosArray.length;
    if (projectCount === 0) return;

    const { isStatic, cardWidth } = computeLayout(width, projectCount);
    const peek = getPeekPx(width);

    container.style.setProperty("--gc-card-width", `${cardWidth}px`);
    container.style.setProperty("--gc-peek", `${peek}px`);
    container.style.setProperty("--gc-gap", `${GAP_PX}px`);

    setLayoutState((prev) => {
      if (prev.isStatic === isStatic && prev.cardWidth === cardWidth) {
        return prev;
      }
      return { isStatic, cardWidth };
    });

    if (emblaApi) {
      setTimeout(() => {
        emblaApi.reInit({
          align: "start",
          containScroll: "trimSnaps",
          dragFree: false,
          loop: false,
          skipSnaps: false,
          watchDrag: !isStatic,
        });
      }, 50);
    }
  }, [projetosArray.length, emblaApi]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    applyLayout();

    let resizeTimeout;
    const observer = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(applyLayout, 50);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      clearTimeout(resizeTimeout);
    };
  }, [applyLayout]);

  useEffect(() => {
    if (emblaApi && containerWidth > 0) {
      emblaApi.reInit({
        align: "start",
        containScroll: "trimSnaps",
        dragFree: false,
        loop: false,
        skipSnaps: false,
        watchDrag: !layoutState.isStatic,
      });
    }
  }, [containerWidth, emblaApi, layoutState.isStatic]);

  // ------------------------------------------------------------
  // BOTÕES
  // ------------------------------------------------------------
  const updateButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  // ------------------------------------------------------------
  // BLUR
  // ------------------------------------------------------------
  const updateEdgeBlur = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const slides = viewport.querySelectorAll(".gallery-slide");

    slides.forEach((slide) => {
      slide.classList.remove("gallery-slide-blur");
    });

    if (window.innerWidth <= 560) return;
    if (layoutState.isStatic) return;
    if (slides.length === 0) return;

    const viewportRect = viewport.getBoundingClientRect();

    let leftEdgeSlide = null;
    let leftEdgeLeftPos = Infinity;

    let rightEdgeSlide = null;
    let rightEdgeRightPos = -Infinity;

    slides.forEach((slide) => {
      const slideRect = slide.getBoundingClientRect();

      const crossesLeftEdge =
        slideRect.left < viewportRect.left && slideRect.right > viewportRect.left;

      const crossesRightEdge =
        slideRect.right > viewportRect.right && slideRect.left < viewportRect.right;

      const isPartiallyVisible = 
        (crossesLeftEdge || crossesRightEdge) &&
        slideRect.right > viewportRect.left + 20 &&
        slideRect.left < viewportRect.right - 20;

      if (crossesLeftEdge && slideRect.left < leftEdgeLeftPos && isPartiallyVisible) {
        leftEdgeLeftPos = slideRect.left;
        leftEdgeSlide = slide;
      }

      if (crossesRightEdge && slideRect.right > rightEdgeRightPos && isPartiallyVisible) {
        rightEdgeRightPos = slideRect.right;
        rightEdgeSlide = slide;
      }
    });

    if (leftEdgeSlide) {
      leftEdgeSlide.classList.add("gallery-slide-blur");
    }
    if (rightEdgeSlide && rightEdgeSlide !== leftEdgeSlide) {
      rightEdgeSlide.classList.add("gallery-slide-blur");
    }
  }, [layoutState.isStatic]);

  // ------------------------------------------------------------
  // CLICK EM CARD COM BLUR - ROLA ATÉ FICAR VISÍVEL
  // ------------------------------------------------------------
  const handleCardClick = useCallback(
    (event, projetoId, slideElement) => {
      // Verifica se o card está com blur
      const isBlurred = slideElement.classList.contains("gallery-slide-blur");
      
      if (isBlurred && emblaApi) {
        event.preventDefault();
        
        // Encontra o índice do slide
        const slides = viewportRef.current?.querySelectorAll(".gallery-slide");
        let targetIndex = -1;
        slides?.forEach((slide, index) => {
          if (slide === slideElement) {
            targetIndex = index;
          }
        });
        
        if (targetIndex !== -1) {
          // Rola até o slide ficar visível
          emblaApi.scrollTo(targetIndex);
          
          // Aguarda o scroll terminar e verifica se está visível
          const checkVisibility = () => {
            const rect = slideElement.getBoundingClientRect();
            const viewport = viewportRef.current;
            if (!viewport) return;
            
            const viewportRect = viewport.getBoundingClientRect();
            
            // Verifica se o slide está totalmente visível
            const isFullyVisible = 
              rect.left >= viewportRect.left - 5 &&
              rect.right <= viewportRect.right + 5;
            
            if (!isFullyVisible) {
              // Se não estiver totalmente visível, tenta novamente com um pequeno ajuste
              const currentIndex = emblaApi.selectedScrollSnap();
              if (currentIndex !== targetIndex) {
                emblaApi.scrollTo(targetIndex);
                setTimeout(checkVisibility, 200);
              }
            }
          };
          
          setTimeout(checkVisibility, 300);
        }
        return;
      }
      
      // Se não tiver blur, navega normalmente
      navigate(`/project/${projetoId}`);
    },
    [emblaApi, navigate]
  );

  // ------------------------------------------------------------
  // EVENTOS DO EMBLA
  // ------------------------------------------------------------
  useEffect(() => {
    if (!emblaApi) return;

    updateButtons();
    requestAnimationFrame(updateEdgeBlur);

    emblaApi.on("scroll", updateEdgeBlur);
    emblaApi.on("select", updateEdgeBlur);
    emblaApi.on("settle", updateEdgeBlur);
    emblaApi.on("reInit", updateEdgeBlur);

    emblaApi.on("select", updateButtons);
    emblaApi.on("reInit", updateButtons);

    return () => {
      emblaApi.off("scroll", updateEdgeBlur);
      emblaApi.off("select", updateEdgeBlur);
      emblaApi.off("settle", updateEdgeBlur);
      emblaApi.off("reInit", updateEdgeBlur);

      emblaApi.off("select", updateButtons);
      emblaApi.off("reInit", updateButtons);
    };
  }, [emblaApi, updateEdgeBlur, updateButtons]);

  // ------------------------------------------------------------
  // NAVEGAÇÃO
  // ------------------------------------------------------------
  const scrollPrev = useCallback(() => {
    if (canScrollPrev) {
      emblaApi?.scrollPrev();
    }
  }, [emblaApi, canScrollPrev]);

  const scrollNext = useCallback(() => {
    if (canScrollNext) {
      emblaApi?.scrollNext();
    }
  }, [emblaApi, canScrollNext]);

  const setViewportRefs = useCallback(
    (node) => {
      viewportRef.current = node;
      emblaRef(node);
    },
    [emblaRef]
  );

  // ------------------------------------------------------------
  // ESTADO VAZIO
  // ------------------------------------------------------------
  if (projetosArray.length === 0) {
    return (
      <section className="gallery-carousel">
        <h2 className="gallery-title">Check out my projects:</h2>
        <p className="gallery-empty">No projects available yet.</p>
      </section>
    );
  }

  const isStatic = layoutState.isStatic;

  return (
    <section className="gallery-carousel">
      <h2 className="gallery-title">Check out my projects:</h2>

      <div
        ref={containerRef}
        className={`gallery-container${isStatic ? " gallery-container--no-loop" : ""}`}
      >
        <div className="gallery-viewport" ref={setViewportRefs}>
          <div className="gallery-slides">
            {projetosArray.map((projeto) => (
              <div key={projeto.id} className="gallery-slide">
                <div
                  className="gallery-card"
                  role="button"
                  tabIndex={0}
                  onClick={(event) => {
                    const slideElement = event.currentTarget.closest(".gallery-slide");
                    if (slideElement) {
                      handleCardClick(event, projeto.id, slideElement);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      const slideElement = event.currentTarget.closest(".gallery-slide");
                      if (slideElement) {
                        handleCardClick(event, projeto.id, slideElement);
                      }
                    }
                  }}
                >
                  <div className="gallery-card-image-wrapper">
                    <img
                      className="gallery-card-img"
                      src={projeto.thumbnail}
                      alt={projeto.titulo}
                      draggable={false}
                    />
                  </div>
                  <p className="gallery-card-title">{projeto.titulo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {(!isStatic || window.innerWidth <= 560) && projetosArray.length > 1 && (
          <>
            <button
              type="button"
              className={`gallery-arrow gallery-arrow-prev ${!canScrollPrev ? "gallery-arrow-disabled" : ""}`}
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              aria-label="Previous projects"
            >
              ‹
            </button>
            <button
              type="button"
              className={`gallery-arrow gallery-arrow-next ${!canScrollNext ? "gallery-arrow-disabled" : ""}`}
              onClick={scrollNext}
              disabled={!canScrollNext}
              aria-label="Next projects"
            >
              ›
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export default GalleryCarousel;