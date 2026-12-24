import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { isApiUnavailable } from './api';
import { markApiDown, markApiUp } from './lib/apiStatus';
import { reloadOnceForNewVersion } from './lib/chunkReload';

// Tras un despliegue, una pestaña abierta puede pedir archivos JS que ya no existen:
// Vite avisa con este evento y se recarga la página (una sola vez) para obtener la versión nueva.
window.addEventListener("vite:preloadError", (event) => {
  if (reloadOnceForNewVersion()) event.preventDefault();
});

const queryClient = new QueryClient({
  // Estado global de la API: el aviso "No podemos conectar…" se muestra u oculta según estas respuestas
  queryCache: new QueryCache({
    onError: (error) => { if (isApiUnavailable(error)) markApiDown(); },
    onSuccess: () => markApiUp(),
  }),
  defaultOptions: {
    queries: {
      // Evita volver a pedir los mismos datos en cada navegación
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      // Solo se reintenta si el servidor no respondió; un 400 (id inválido…) no cambiará al repetirlo
      retry: (failureCount, error) => isApiUnavailable(error) && failureCount < 1,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
