import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from "@tanstack/react-query";
import './index.css'
import App from './App.tsx'
import { queryClient } from "./shared/lib/react-query";
import { AppToastProvider } from "./shared/components/organisms/Toast/ToastProvider";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppToastProvider>
        <App />
      </AppToastProvider>
    </QueryClientProvider>
  </StrictMode>,
)
