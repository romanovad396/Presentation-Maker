import { useEffect } from "react";
import { App } from "../../components/App.js";
import { createTestPresentation } from "../../data.js";
import { useAppDispatch } from "../../store/hooks.js";
import {
  clearPresentation,
  setPresentation,
} from "../../store/slices/presentationSlice.js";

function EditorPage() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(setPresentation(createTestPresentation()));
    return () => {
      dispatch(clearPresentation());
    };
  }, [dispatch]);

  return <App />;
}

export { EditorPage };
