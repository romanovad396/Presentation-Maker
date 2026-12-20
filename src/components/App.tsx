import { useSelector } from "react-redux";
import {
  getHasPresentation,
  getIsPreviewMode,
} from "../store/slices/selectors.js";
import { setPreviewMode } from "../store/slices/presentationSlice.js";
import { useAppDispatch } from "../store/hooks.js";
import { Toolbar } from "./Toolbar/Toolbar.js";
import { SlideList } from "./SlideList/SlideList.js";
import { Workspace } from "./Workspace/Workspace.js";
import { PreviewOverlay } from "./PreviewOverlay/PreviewOverlay.js";
import styles from "./App.module.css";

function App() {
  // Берем данные из store, когда они меняются, App перерисовывается сам
  const dispatch = useAppDispatch();

  const hasPresentation = useSelector(getHasPresentation);
  const isPreviewMode = useSelector(getIsPreviewMode);

  if (!hasPresentation) {
    return <div>Загрузка...</div>;
  }

  if (isPreviewMode) {
    return <PreviewOverlay onClose={() => dispatch(setPreviewMode(false))} />;
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar />

      <div className={styles.mainArea}>
        <SlideList />
        <Workspace />
      </div>
    </div>
  );
}

export { App };
