// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

import AuthEntry from "@/pages/AuthEntry";
import HRMMenuPage from "@/layouts/main/HRMMenuPage";
import AppRoutes from "@/router/AppRoutes";
import ProtectedRoute from "@/router/ProtectedRoute";
import ChatBellNotifier from "@/chat/ChatBellNotifier";

import ToastPortal from "@/compos/other/ConfirmToastPortal";

import "./components/lexical-playground/src/index.css";
import "katex/dist/katex.min.css";

import "./index.css";
import "./ifont.css";
import "./istat-cards.css";
import "./TopBarFilters.sd.css";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

const App = (
  <ThemeProvider defaultTheme="system" storageKey="hrm-theme">
    <TooltipProvider delayDuration={0}>
      <ToastPortal />

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthEntry />} />

          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <>
                  <ChatBellNotifier />
                  <HRMMenuPage />
                </>
              }
            >
              <Route path="/*" element={<AppRoutes />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </ThemeProvider>
);

ReactDOM.createRoot(document.getElementById("root")!).render(App);