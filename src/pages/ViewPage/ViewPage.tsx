import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button/Button.js";
import { SlidePreview } from "../../components/SlidePreview/SlidePreview.js";
import { SLIDE_HEIGHT, SLIDE_WIDTH } from "../../constant.js";
import { useWindowSize } from "../../hooks/UseWindowSize/useWindowSize.js";
import { getPresentation } from "../../services/presentations.js";
import type { Presentation } from "../../types/presentation.js";
import styles from "../../components/PreviewOverlay/PreviewOverlay.module.css";

const CONTROLS_HEIGHT = 60;

function ViewPresentation({ id }: { id: string }) {
  const navigate = useNavigate();
  const { width, height } = useWindowSize();
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPresentation(): Promise<void> {
      try {
        const data = await getPresentation(id);

        if (active) {
          setPresentation(data);
        }
      } catch {
        if (active) {
          setPresentation(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPresentation();

    return () => {
      active = false;
    };
  }, [id]);

  const slideCount = presentation?.slides.length ?? 0;
  const lastIndex = Math.max(slideCount - 1, 0);
  const slide = presentation?.slides[currentSlideIndex];
  const scale = Math.max(
    0,
    Math.min(width / SLIDE_WIDTH, (height - CONTROLS_HEIGHT) / SLIDE_HEIGHT),
  );

  function goPrev(): void {
    setCurrentSlideIndex((index) => Math.max(index - 1, 0));
  }

  function goNext(): void {
    setCurrentSlideIndex((index) => Math.min(index + 1, lastIndex));
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        navigate("/");
      } else if (
        event.key === "ArrowRight" ||
        (event.key === " " && !(event.target instanceof HTMLButtonElement))
      ) {
        event.preventDefault();
        setCurrentSlideIndex((index) => Math.min(index + 1, lastIndex));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setCurrentSlideIndex((index) => Math.max(index - 1, 0));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lastIndex, navigate]);

  if (loading) {
    return <p role="status">Загрузка презентации…</p>;
  }

  if (!presentation) {
    return (
      <main>
        <p role="alert">Не удалось загрузить презентацию.</p>
        <Link to="/">К списку презентаций</Link>
      </main>
    );
  }

  return (
    <main className={styles.overlay} aria-label={presentation.name}>
      <div className={styles.slideArea}>
        {slide ? (
          <div
            className={styles.frame}
            style={{ width: SLIDE_WIDTH * scale, height: SLIDE_HEIGHT * scale }}
          >
            <div
              className={styles.scaler}
              style={{ transform: `scale(${scale})` }}
            >
              <SlidePreview slide={slide} />
            </div>
          </div>
        ) : (
          <p className={styles.empty}>В презентации нет слайдов.</p>
        )}
      </div>

      <div className={styles.controls}>
        <Button
          text="Назад"
          onClick={goPrev}
          disabled={currentSlideIndex === 0}
        />
        <span>
          {slide ? currentSlideIndex + 1 : 0} / {slideCount}
        </span>
        <Button
          text="Далее"
          onClick={goNext}
          disabled={currentSlideIndex >= lastIndex}
        />
        <Button text="Закрыть" onClick={() => navigate("/")} />
      </div>
    </main>
  );
}

function ViewPage() {
  const { id } = useParams();

  if (!id) {
    return <Link to="/">К списку презентаций</Link>;
  }

  return <ViewPresentation key={id} id={id} />;
}

export { ViewPage };
