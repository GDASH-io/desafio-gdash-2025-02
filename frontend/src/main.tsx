import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import './index.css';
import { ThemeProvider } from "./hooks/theme-provider";
import { useAuthStore } from "./lib/auth-store";

useAuthStore.getState().initialize();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
