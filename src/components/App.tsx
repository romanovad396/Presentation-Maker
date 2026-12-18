import { useSelector } from "react-redux";
import {
  getPresentation,
  getActiveSlideId,
  getIsPreviewMode,
} from "../store/slices/selectors.js";
import { setPreviewMode } from "../store/slices/presentationSlice.js";
import { useAppDispatch } from "../store/hooks.js";
import { useHistoryUI } from "../hooks/UseHistoryUI/useHistoryUI.js";
import { Toolbar } from "../components/Toolbar/Toolbar.js";
import { SlideList } from "../components/SlideList/SlideList.js";
import { Workspace } from "../components/Workspace/Workspace.js";
import { PreviewOverlay } from "../components/PreviewOverlay/PreviewOverlay.js";
import styles from "./App.module.css";

function App() {
  // Берем даннеы из store, когда они меняются, App перерисовывается сам
  const presentation = useSelector(getPresentation);
  const selectedSlideId = useSelector(getActiveSlideId);
  const isPreviewMode = useSelector(getIsPreviewMode);
  const dispatch = useAppDispatch();

  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();

  if (!presentation) {
    return <div>Загрузка...</div>;
  }

  if (isPreviewMode) {
    return (
      <PreviewOverlay
        presentation={presentation}
        currentSlideId={selectedSlideId}
        onClose={() => dispatch(setPreviewMode(false))}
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
