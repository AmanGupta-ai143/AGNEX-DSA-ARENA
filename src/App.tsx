import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import './styles/landing.css'
import './styles/sheets.css'
import RequireAuth from './components/RequireAuth.tsx'
import Layout from './components/Layout.tsx'
import HomePage from './pages/HomePage.tsx'

const AccountPage = lazy(() => import('./pages/AccountPage.tsx'))
const ArenaLayout = lazy(() => import('./components/arena/ArenaLayout.tsx'))
const ArenaHomePage = lazy(() => import('./pages/arena/ArenaHomePage.tsx'))
const ArenaRoadmapPage = lazy(() => import('./pages/arena/ArenaRoadmapPage.tsx'))
const ArenaPlacementPage = lazy(() => import('./pages/arena/ArenaPlacementPage.tsx'))
const ArenaDashboardPage = lazy(() => import('./pages/arena/ArenaDashboardPage.tsx'))
const ArenaProblemsPage = lazy(() => import('./pages/arena/ArenaProblemsPage.tsx'))
const ArenaProblemDetailPage = lazy(() => import('./pages/arena/ArenaProblemDetailPage.tsx'))
const ArenaAdminPage = lazy(() => import('./pages/arena/ArenaAdminPage.tsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.tsx'))
const AuthPage = lazy(() => import('./pages/AuthPage.tsx'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.tsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.tsx'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage.tsx'))
const SheetsPage = lazy(() => import('./pages/SheetsPage.tsx'))

function RouteFallback() {
  return (
    <div className="page" role="status" aria-live="polite">
      <p className="ux-muted">Loading...</p>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="arena" element={<ArenaLayout />}>
            <Route index element={<ArenaHomePage />} />
            <Route path="roadmap" element={<ArenaRoadmapPage />} />
            <Route path="placement" element={<ArenaPlacementPage />} />
            <Route path="dashboard" element={<ArenaDashboardPage />} />
            <Route path="problems" element={<ArenaProblemsPage />} />
            <Route path="problems/:slug" element={<ArenaProblemDetailPage />} />
            <Route path="admin" element={<ArenaAdminPage />} />
          </Route>
          <Route path="sheets" element={<SheetsPage />} />
          {/* Old bookmarks lead to the directory. */}
          <Route path="sheets/*" element={<Navigate to="/sheets" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="login" element={<AuthPage mode="login" />} />
          <Route path="signup" element={<AuthPage mode="signup" />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route
            path="account"
            element={
              <RequireAuth>
                <AccountPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
