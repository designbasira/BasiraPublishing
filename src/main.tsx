import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./styles/themes.css";
import "./lib/i18n";
import { ThemeProvider } from "./contexts/ThemeContext";

// Global error handler for unhandled promise rejections
// This prevents the app from getting stuck when a promise fails silently
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Global] Unhandled promise rejection:', event.reason);
  // Prevent the error from blocking the entire app
  event.preventDefault();
});

// Global error handler for uncaught errors
window.addEventListener('error', (event) => {
  console.error('[Global] Uncaught error:', event.error);
  // Don't prevent default - let the error be logged
});

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);
