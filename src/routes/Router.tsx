import { lazy } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';
import Loadable from '../layouts/full/shared/loadable/Loadable';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

// authentication

const Login2 = Loadable(lazy(() => import('../views/authentication/auth2/Login')));

const Register2 = Loadable(lazy(() => import('../views/authentication/auth2/Register')));

const Maintainance = Loadable(lazy(() => import('../views/authentication/Maintainance')));

// Dashboards
const Modern = Loadable(lazy(() => import('../views/dashboards/Modern')));

//pages
const UserProfile = Loadable(lazy(() => import('../views/pages/user-profile/UserProfile')));
const PrivacyPolicy = Loadable(lazy(() => import('../views/pages/PrivacyPolicy')));
const TermsOfService = Loadable(lazy(() => import('../views/pages/TermsOfService')));

/* ****Apps***** */
const Form = Loadable(lazy(() => import('../views/utilities/form/Form')));
const Table = Loadable(lazy(() => import('../views/utilities/table/Table')));

/* ****Parking System***** */
const ZonePage = Loadable(lazy(() => import('../views/sample-page/ZonePage')));
const GatePage = Loadable(lazy(() => import('../views/sample-page/GatePage')));
const FeePage = Loadable(lazy(() => import('../views/sample-page/FeePage')));
const UserPage = Loadable(lazy(() => import('../views/sample-page/UserPage')));
const AuditLogPage = Loadable(lazy(() => import('../views/sample-page/AuditLogPage')));
const TransactionPage = Loadable(lazy(() => import('../views/sample-page/TransactionPage')));

/* ****Kiosk***** */
const KioskSetupPage = Loadable(lazy(() => import('../views/sample-page/KioskSetupPage')));
const KioskDashboardPage = Loadable(lazy(() => import('../views/sample-page/KioskDashboardPage')));
const KioskEntryPage = Loadable(lazy(() => import('../views/sample-page/KioskEntryPage')));
const KioskExitPage = Loadable(lazy(() => import('../views/sample-page/KioskExitPage')));

const Error = Loadable(lazy(() => import('../views/authentication/Error')));

// // icons
const SolarIcon = Loadable(lazy(() => import('../views/icons/SolarIcon')));

const Router = [
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <FullLayout />,
        children: [
          { path: '/', exact: true, element: <Modern /> },
          { path: '*', element: <Navigate to="/auth/404" /> },

          { path: '/utilities/form', element: <Form /> },
          { path: '/utilities/table', element: <Table /> },
          { path: '/user-profile', element: <UserProfile /> },
          { path: '/icons/iconify', element: <SolarIcon /> },

          // Parking System Routes
          { path: '/parking/zone', element: <ZonePage /> },
          { path: '/parking/gates', element: <GatePage /> },
          { path: '/parking/fee', element: <FeePage /> },
          { path: '/parking/transaction', element: <TransactionPage /> },
          { path: '/users', element: <UserPage /> },
          { path: '/audit-logs', element: <AuditLogPage /> },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      {
        element: <PublicRoute />,
        children: [
           { path: '/auth/auth2/login', element: <Login2 /> },
          { path: '/auth/auth2/register', element: <Register2 /> },
        ],
      },

      // Parkirwok Routes (Not protected, always accessible)
      { path: '/parkirwok/setup', element: <KioskSetupPage /> },
      { path: '/parkirwok/dashboard', element: <KioskDashboardPage /> },
      { path: '/parkirwok/entry', element: <KioskEntryPage /> },
      { path: '/parkirwok/exit', element: <KioskExitPage /> },
      { path: '/privacy-policy', element: <PrivacyPolicy /> },
      { path: '/terms-of-service', element: <TermsOfService /> },

      { path: '/auth/maintenance', element: <Maintainance /> },
      { path: '404', element: <Error /> },
      { path: '/auth/404', element: <Error /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
];

const router = createBrowserRouter(Router);

export default router;
