import type { WidgetTaskHandlerProps } from "react-native-android-widget";
import { StreakWidget } from "./StreakWidget";
import { loadSnapshot } from "./snapshot";

/** Runs headless (app may be closed) whenever Android asks the widget to draw. */
export async function widgetTaskHandler({ widgetAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === "WIDGET_DELETED") return;
  renderWidget(StreakWidget({ snapshot: await loadSnapshot() }));
}
