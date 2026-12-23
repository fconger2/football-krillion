import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.example.raretrivia", // change to your own reverse-domain id before `npm run ios:add`
  appName: "Football Krillion",
  webDir: "out",
  backgroundColor: "#0c3b25",
  ios: { contentInset: "never" },
};
export default config;
