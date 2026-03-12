import { createBrowserRouter } from 'react-router-dom'
import MainPage from "../features/main/page/Main.tsx";
import GridPagination from "../features/grid/page/GridPagination.tsx";
import GridScroll from "../features/grid/page/GridScroll.tsx";
import SimplePopup from "../features/popup/page/SimplePopup.tsx";
import FilterPage from "../features/filter/page/FilterPage.tsx";
import FilterPage2 from "../features/filter/page/FilterPage2.tsx";
import ExcludeFilter from "../features/filter/page/ExcludeFilter.tsx";
import ExcludeFilter2 from "../features/filter/page/ExcludeFilter2.tsx";
import ExcludeFilter3 from "../features/filter/page/ExcludeFilter3.tsx";
import ExcludeFilter4 from "../features/filter/page/ExcludeFilter4.tsx";
import ExcludeFilter5 from "../features/filter/page/ExcludeFilter5.tsx";
import Wizard from "../features/wizard/page/Wizard.tsx";
import Wizard2 from "../features/wizard/page/Wizard2.tsx";
import Wizard3 from "../features/wizard/page/Wizard3.tsx";
import Wizard4 from "../features/wizard/page/Wizard4.tsx";
import WizardPopup from "../features/wizard_popup/WizardPopup.tsx";
import WizardPage from "../features/wizard_popup/WizardPage.tsx";
import WizardPage2 from "../features/wizard_popup/WizardPage2.tsx";
import DetectionPage from "../features/detection/DetectionPage.tsx";
import WizardStep2Page from "../features/filter/page/WizardStep2.tsx";
import WizardPopupPage from "../features/filter/page/WizardPopup.tsx";
import InstanceSchemaSplit from "../features/filter/page/InstanceSchemaSplit.tsx";


const router = createBrowserRouter([
    // {
    //     path: '/',
    //     element: <RootLayout />,
    //     errorElement: <NotFound />,
    //     children: [
    //         { index: true, element: <Home /> },
    //         { path: 'about', element: <About /> },
    //         { path: 'login', element: <Login /> },
    //     ],
    // },
    {
        path: '/',
        element: <MainPage />,

    },
    {
        path: '/grid/pagination',
        element: <GridPagination />,
    },
    {
        path: '/grid/scroll',
        element: <GridScroll />,
    },
    {
        path: '/popup',
        element: <SimplePopup />,
    },
    {
        path: '/filter',
        element: <FilterPage />
    },
    {
        path: '/filter2',
        element: <FilterPage2 />
    },
    {
        path: '/filter/exclude',
        element: <ExcludeFilter />,
    },
    {
        path: '/filter/exclude2',
        element: <ExcludeFilter2 />,
    },
    {
        path: '/filter/exclude3',
        element: <ExcludeFilter3 />,
    },
    {
        path: '/filter/exclude4',
        element: <ExcludeFilter4 />,
    },
    {
        path: '/filter/exclude5',
        element: <ExcludeFilter5 />,
    },
    {
        path: '/wizard',
        element: <WizardPage />,
    },
    {
        path: '/wizard2',
        element: <Wizard2 />,
    },
    {
        path: '/wizard3',
        element: <Wizard3 />,
    },
    {
        path: '/wizard4',
        element: <Wizard4 />,
    },
    {
        path: '/detection',
        element: <DetectionPage />,
    },
    {
        path: '/wizardp',
        element: <WizardPopup open={false} onClose={function(): void {
            throw new Error('Function not implemented.');
        } } />,
    },
    {
        path: '/filter/instance-step',
        element: <WizardStep2Page />,
    },
    {
        path: '/filter/instance-popup',
        element: <WizardPopupPage />,
    },
    {
        path: '/filter/instance-split',
        element: <InstanceSchemaSplit />,
    },


])

export default router