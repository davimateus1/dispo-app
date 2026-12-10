// App entry: expo-router, plus the headless task that draws the Android home-screen widget.
import "expo-router/entry";
import { Platform } from "react-native";
import { hasNativeModule } from "./utils/nativeModule";

// Not in Expo Go: only native builds ship the widget module.
if (Platform.OS === "android" && hasNativeModule("AndroidWidget")) {
  const { registerWidgetTaskHandler } = require("react-native-android-widget");
  const { widgetTaskHandler } = require("./widgets/taskHandler");
  registerWidgetTaskHandler(widgetTaskHandler);
}
