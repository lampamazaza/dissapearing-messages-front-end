import "./styles/index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { AuthenticationContextProvider } from "./components/Authentication/AuthenticationContext/AuthenticationContext";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <AuthenticationContextProvider>
      <App />
    </AuthenticationContextProvider>
  </StrictMode>
);
