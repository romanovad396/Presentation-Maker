import { useState, useEffect, useCallback, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import type { Presentation } from "../../types/presentation.js";
import { SlidePreview } from "../../components/SlidePreview/SlidePreview.js";

async function waitForImages(element: HTMLElement): Promise<void> {
  const images = Array.from(element.querySelectorAll("img"));
  await Promise.all(
    images.map((image) => image.decode().catch(() => undefined)),
  );
}

function usePdfExport() {
  const [presentationToExport, setPresentationToExport] =
    useState<Presentation | null>(null);

  // Кнопка только запоминает презентацию, а сам экспорт запускает useEffect
  const exportToPdf = useCallback((presentation: Presentation): void => {
    setPresentationToExport(presentation);
  }, []);

  useEffect(() => {
    if (!presentationToExport) {
      return;
    }
    const presentation = presentationToExport;
    let isCancelled = false; // станет true, если компонент исчез до конца экспорта

    // Невидимый контейнер за пределами экрана для отрисовки слайдов
    const container = document.createElement("div");
    container.style.position = "fixed";
    container.style.left = "-10000px";
    container.style.top = "0";
    document.body.appendChild(container); // добавляем контейнер на страницу

    async function exportSlides(): Promise<void> {
      let pdf: jsPDF | null = null;

      for (const slide of presentation.slides) {
        // Слайд -> HTML-разметка -> DOM-элемент
        container.innerHTML = renderToStaticMarkup(
          createElement(SlidePreview, { slide }),
        );
        const slideElement = container.firstElementChild as HTMLElement;
        await waitForImages(slideElement);

        // Рендерим DOM в Canvas
        const canvas = await html2canvas(slideElement, {
          scale: 2, // увеличиваем в 2 раза для качества
          useCORS: true, // разрешает снимать картинки, загруженные с других сайтов
        });
        if (isCancelled) {
          return;
        }

        const width = slideElement.offsetWidth;
        const height = slideElement.offsetHeight;

        // canvas -> страница PDF
        // Первая страница создаётся вместе с документом, остальные добавляем
        if (!pdf) {
          pdf = new jsPDF({
            orientation: "landscape",
            unit: "pt",
            format: [width, height],
          });
        } else {
          pdf.addPage([width, height], "landscape");
        }
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, width, height);
      }

      pdf?.save(`${presentation.name}.pdf`);
    }

    exportSlides()
      .catch((error) => console.error("Не удалось экспортировать PDF", error))
      .finally(() => {
        if (!isCancelled) {
          setPresentationToExport(null);
        }
      });

    // Убираем невидимый контейнер и не даём незаконченному экспорту менять состояние
    return () => {
      isCancelled = true;
      container.remove();
    };
  }, [presentationToExport]);

  return { exportToPdf, isExporting: presentationToExport !== null };
}

export { usePdfExport };
