import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./CategoryFilter.css";

export default function CategoryFilter({ categorias, ativa, onChange }) {
  const navRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollStart = useRef(0);
  const hasDragged = useRef(false);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [grabbing, setGrabbing] = useState(false);

  const checkScroll = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [categorias, checkScroll]);

  // Centraliza suavemente a categoria selecionada se estiver perto das bordas
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const activeBtn = el.querySelector(".cat-filter__btn.is-active");
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [ativa]);

  const handleMouseDown = (e) => {
    const el = navRef.current;
    if (!el) return;
    isDragging.current = true;
    hasDragged.current = false;
    setGrabbing(true);
    startX.current = e.pageX - el.offsetLeft;
    scrollStart.current = el.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const el = navRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - startX.current;
    if (Math.abs(walk) > 5) {
      hasDragged.current = true;
    }
    el.scrollLeft = scrollStart.current - walk;
  };

  const stopDragging = () => {
    isDragging.current = false;
    setGrabbing(false);
  };

  const handleCategoryClick = (cat) => {
    // Evita selecionar a categoria se o usuário apenas arrastou a barra
    if (hasDragged.current) {
      hasDragged.current = false;
      return;
    }
    onChange(cat);
  };

  const scrollByAmount = (direction) => {
    const el = navRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 260, behavior: "smooth" });
  };

  return (
    <div className="cat-filter-wrapper">
      {canScrollLeft && (
        <button
          type="button"
          className="cat-filter__arrow cat-filter__arrow--left"
          onClick={() => scrollByAmount(-1)}
          aria-label="Rolar categorias para a esquerda"
        >
          <ChevronLeft size={18} />
        </button>
      )}

      <nav
        ref={navRef}
        className={`cat-filter ${grabbing ? "is-grabbing" : ""}`}
        aria-label="Filtrar por categoria"
        onScroll={checkScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
      >
        {categorias.map((cat) => {
          const isActive = cat === ativa;
          return (
            <button
              key={cat}
              type="button"
              className={`cat-filter__btn ${isActive ? "is-active" : ""}`}
              onClick={() => handleCategoryClick(cat)}
              aria-pressed={isActive}
            >
              {cat}
            </button>
          );
        })}
      </nav>

      {canScrollRight && (
        <button
          type="button"
          className="cat-filter__arrow cat-filter__arrow--right"
          onClick={() => scrollByAmount(1)}
          aria-label="Rolar categorias para a direita"
        >
          <ChevronRight size={18} />
        </button>
      )}
    </div>
  );
}