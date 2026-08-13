import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import { AppAuthProvider } from '@/lib/AppAuth';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Overview from '@/pages/Overview';
import MapPage from '@/pages/MapPage';
import ProjectsDirectory from '@/pages/ProjectsDirectory';
import CMS from '@/pages/CMS';
import Pipeline from '@/pages/Pipeline';
import Team from '@/pages/Team';
import Notifications from '@/pages/Notifications';
import Profile from '@/pages/Profile';
import ProjectDetail from '@/pages/ProjectDetail';
import CalendarPage from '@/pages/Calendar';

function App() {
  return (
    <AuthProvider>
      <AppAuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <ScrollToTop />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/projects/:id" element={
                <ProtectedRoute>
                  <div className="min-h-screen bg-background"><ProjectDetail /></div>
                </ProtectedRoute>
              } />
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/" element={<Overview />} />
                  <Route path="/map" element={<MapPage />} />
                  <Route path="/projects" element={<ProjectsDirectory />} />
                  <Route path="/cms" element={<CMS />} />
                  <Route path="/cms/:id" element={<CMS />} />
                  <Route path="/pipeline" element={<Pipeline />} />
                  <Route path="/calendar" element={<CalendarPage />} />
                  <Route path="/team" element={<ProtectedRoute roles={['admin']}><Team /></ProtectedRoute>} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
              </Route>
              <Route path="*" element={<PageNotFound />} />
            </Routes>
            <Toaster />
          </Router>
        </QueryClientProvider>
      </AppAuthProvider>
    </AuthProvider>
  )
}

export default App