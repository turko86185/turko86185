import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { createRoutes } from './app/router';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('Elemento #root mancante in index.html');

const router = createBrowserRouter(createRoutes());

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
