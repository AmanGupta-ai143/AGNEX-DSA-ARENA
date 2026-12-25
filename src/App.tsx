import { Navigate, Route, Routes } from 'react-router-dom'
import './styles/landing.css'
import './styles/sheets.css'
import RequireAuth from './components/RequireAuth.tsx'
import Layout from './components/Layout.tsx'
import AccountPage from './pages/AccountPage.tsx'
import DashboardPage from './pages/DashboardPage.tsx'
import AuthPage from './pages/AuthPage.tsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.tsx'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import ResetPasswordPage from './pages/ResetPasswordPage.tsx'
import SheetsPage from './pages/SheetsPage.tsx'
import ArenaLayout from './arena/components/ArenaLayout.tsx'
import ArenaAnalyticsPage from './arena/pages/ArenaAnalyticsPage.tsx'
import ArenaBookmarksPage from './arena/pages/ArenaBookmarksPage.tsx'
import ArenaDashboardPage from './arena/pages/ArenaDashboardPage.tsx'
import ArenaDifficultyPage from './arena/pages/ArenaDifficultyPage.tsx'
import ArenaProblemPage from './arena/pages/ArenaProblemPage.tsx'
import ArenaQuestionsPage from './arena/pages/ArenaQuestionsPage.tsx'
import ArenaRevisionPage from './arena/pages/ArenaRevisionPage.tsx'
import ArenaRoadmapPage from './arena/pages/ArenaRoadmapPage.tsx'
import ArenaSubmissionsPage from './arena/pages/ArenaSubmissionsPage.tsx'
import ArenaTopicsPage from './arena/pages/ArenaTopicsPage.tsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="sheets" element={<SheetsPage />} />
        {/* Old bookmarks lead to the directory. */}
        <Route path="sheets/*" element={<Navigate to="/sheets" replace />} />
        <Route path="arena/problems/:slug" element={<ArenaProblemPage />} />
        <Route path="arena" element={<ArenaLayout />}>
          <Route index element={<ArenaDashboardPage />} />
          <Route path="questions" element={<ArenaQuestionsPage />} />
          <Route path="topics" element={<ArenaTopicsPage />} />
          <Route path="difficulty" element={<ArenaDifficultyPage />} />
          <Route path="roadmap" element={<ArenaRoadmapPage />} />
          <Route path="bookmarks" element={<ArenaBookmarksPage />} />
          <Route path="submissions" element={<ArenaSubmissionsPage />} />
          <Route path="revision" element={<ArenaRevisionPage />} />
          <Route path="analytics" element={<ArenaAnalyticsPage />} />
          <Route path="*" element={<Navigate to="/arena" replace />} />
        </Route>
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
