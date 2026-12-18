import { createDevelopmentAdapter } from "./main.js?v=watch-25";

// No debug listener or inspector is installed on the standalone player page.
if (new URL(location.href).searchParams.get("dev") === "1" && window.parent !== window) {
  const { connectDevelopment } = await import("./dev/bridge.js?v=watch-25");
  connectDevelopment(createDevelopmentAdapter());
}
