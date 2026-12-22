import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminRoute, AccessRoute, HomeRoute, PublicOnlyRoute } from './app/route-guards'
import { AppShell } from './app/AppShell'
import { LoginPage, RegisterPage, GetStartedPage, OAuthCallbackPage } from './features/auth/AuthPages'
import { StaffPage, BranchesPage, InviteCodePage } from './features/hospital/HospitalPages'
import { PatientsPage, PatientRegistrationPage, PatientDetailPage } from './features/patients/PatientPages'
import { NotificationsPage } from './features/notifications/NotificationsPage'
import { AnalyticsPage } from './features/analytics/AnalyticsPage'

function App() {
  return (
    <Routes>
      <Route path="/oauth2/callback" element={<OAuthCallbackPage />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route path="/get-started" element={<GetStartedPage />} />
      <Route path="/" element={<HomeRoute />} />
      <Route element={<AccessRoute />}>
        <Route element={<AppShell />}>
          <Route path="/hospital/doctors" element={<StaffPage kind="doctors" />} />
          <Route path="/hospital/nurses" element={<StaffPage kind="nurses" />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/patients/new" element={<PatientRegistrationPage />} />
          <Route path="/patients/:patientId" element={<Navigate to="medicines" replace />} />
          <Route path="/patients/:patientId/medicines" element={<PatientDetailPage />} />
          <Route path="/patients/:patientId/billing" element={<PatientDetailPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route element={<AdminRoute />}>
            <Route path="/hospital/branches" element={<BranchesPage />} />
            <Route path="/hospital/invite-code" element={<InviteCodePage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
