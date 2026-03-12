import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar.tsx'
import DashboardPage from './pages/DashboardPage.tsx'
import WizardPage from './pages/WizardPage.tsx'
import ValidationPage from './pages/ValidationPage.tsx'
import DbManagementPage from './pages/DbManagementPage.tsx'
import ColumnManagementPage from './pages/ColumnManagementPage.tsx'
import './App.css'
import FilterPage from "./pages/FilterPage.tsx";
import ExcludeFilterPage from "./pages/ExcludeFilterPage.tsx";
import WizardWebPage from "./pages/wizard/WizardWebPage.tsx";

function App() {
    const contextPath = (window.contextPath || '').replace(/\/$/, '')
    const basePath = contextPath + '/sdx'

    // @ts-ignore
    return (
        <BrowserRouter basename={basePath}>
            <div className="sdx-layout">
                <Sidebar />
                <main className="sdx-content">
                    <Routes>
                        <Route index element={<DashboardPage />} />
                        <Route path="wizard" element={<WizardPage />} />
                        <Route path="db-detect" element={<DbManagementPage />} />
                        <Route path="target-column" element={<ColumnManagementPage/>} />
                        <Route path="dashboard" element={<DashboardPage/>} />
                        <Route path="validation" element={<ValidationPage />} />
                        <Route path="*" element={<Navigate to="" replace />} />
                        <Route path="detect-pattern" element={<FilterPage />} />
                        <Route path="exclude-filter" element={<ExcludeFilterPage />} />

                        <Route path="wizardWeb" element={<WizardWebPage />} />


                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    )
}

export default App