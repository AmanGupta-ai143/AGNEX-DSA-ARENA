import { Navigate, Route, Routes } from 'react-router-dom'
import './styles/landing.css'
import './styles/sheets.css'
import RequireAuth from './components/RequireAuth.tsx'
import Layout from './components/Layout.tsx'
import AccountPage from './pages/AccountPage.tsx'
import ArenaLayout from './components/arena/ArenaLayout.tsx'
import ArenaDashboardPage from './pages/arena/ArenaDashboardPage.tsx'
import ArenaHomePage from './pages/arena/ArenaHomePage.tsx'
import ArenaPlacementPage from './pages/arena/ArenaPlacementPage.tsx'
import ArenaProblemDetailPage from './pages/arena/ArenaProblemDetailPage.tsx'
import ArenaProblemsPage from './pages/arena/ArenaProblemsPage.tsx'
import ArenaRoadmapPage from './pages/arena/ArenaRoadmapPage.tsx'
import DashboardPage from './pages/DashboardPage.tsx'
import AuthPage from './pages/AuthPage.tsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.tsx'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import ResetPasswordPage from './pages/ResetPasswordPage.tsx'
import SheetsPage from './pages/SheetsPage.tsx'

function App() {
  return (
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
  )
}

export default App
