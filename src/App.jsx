import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { ToastProvider } from './contexts/ToastContext'
import { AuthProvider } from './contexts/AuthContext'
import { SettingsProvider } from './contexts/SettingsContext'
import { PrintProvider } from './contexts/PrintContext'
import { LockProvider } from './contexts/LockContext'
import RequireAuth from './components/RequireAuth'
import Protected from './components/Protected'
import Layout from './components/Layout'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Caisse from './pages/Caisse'
import Today from './pages/Today'
import Closing from './pages/Closing'
import History from './pages/History'
import Settings from './pages/Settings'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SettingsProvider>
            <PrintProvider>
              <LockProvider>
                <BrowserRouter>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/forgot" element={<ForgotPassword />} />
                    <Route path="/reset" element={<ResetPassword />} />

                    <Route
                      element={
                        <RequireAuth>
                          <Layout />
                        </RequireAuth>
                      }
                    >
                      <Route path="/caisse" element={<Caisse />} />
                      <Route path="/today" element={<Protected><Today /></Protected>} />
                      <Route path="/closing" element={<Protected><Closing /></Protected>} />
                      <Route path="/history" element={<Protected><History /></Protected>} />
                      <Route path="/settings" element={<Protected><Settings /></Protected>} />
                    </Route>

                    <Route path="*" element={<Navigate to="/caisse" replace />} />
                  </Routes>
                </BrowserRouter>
              </LockProvider>
            </PrintProvider>
          </SettingsProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
