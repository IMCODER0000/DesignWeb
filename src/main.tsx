import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import router from "./app/Route.tsx";
import WizardPopup from './features/wizard_popup/WizardPopup.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <RouterProvider router={router} />
        <WizardPopup />
    </StrictMode>
)