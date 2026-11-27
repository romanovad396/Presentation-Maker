import type { Presentation } from "../types/presentation.js";
import {
  getSelectedSlideId,
  getPreviewMode,
  setPreviewMode,
} from "../editor.js";
import { Toolbar } from "../components/Toolbar/Toolbar.js";
import { SlideList } from "../components/SlideList/SlideList.js";
import { Workspace } from "../components/Workspace/Workspace.js";
import { PreviewOverlay } from "../components/PreviewOverlay/PreviewOverlay.js";
import { useHistoryUI } from "../hooks/UseHistoryUI/useHistoryUI.js";
import styles from "./App.module.css";

type AppProps = {
  presentation: Presentation;
};

function App({ presentation }: AppProps) {
  const selectedSlideId = getSelectedSlideId();

  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();

  if (getPreviewMode()) {
    return (
      <PreviewOverlay
        presentation={presentation}
        currentSlideId={selectedSlideId}
        onClose={() => setPreviewMode(false)}
      />
    );
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar
        presentation={presentation}
        selectedSlideId={selectedSlideId}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={onUndo}
        onRedo={onRedo}
      />
      <div className={styles.mainArea}>
        <SlideList
          presentation={presentation}
          selectedSlideId={selectedSlideId}
        />
        <Workspace
          presentation={presentation}
          selectedSlideId={selectedSlideId}
        />
      </div>
    </div>
  );
}

export { App };
