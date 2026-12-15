import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { applyTheme } from "./lib/theme";
import App from "./App";

applyTheme();
const isAdmin = location.pathname === "/admin" || location.pathname.startsWith("/admin/");
const root = createRoot(document.getElementById("root")!);

if (isAdmin) {
  // Chunk riêng: khách thường không tải code admin
  void import("./admin/AdminApp").then(({ default: AdminApp }) => root.render(<StrictMode><AdminApp /></StrictMode>));
} else {
  root.render(<StrictMode><App /></StrictMode>);
}
