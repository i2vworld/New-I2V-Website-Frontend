import { Route, Routes } from 'react-router-dom'
import CorporateLayout from '../layouts/CorporateLayout'
import LoginPage from '../pages/auth/LoginPage'
import AboutPage from '../pages/public/AboutPage'
import AssessmentPage from '../pages/public/AssessmentPage'
import CareersPage from '../pages/public/CareersPage'
import JobDetailPage from '../pages/public/JobDetailPage'
import JobApplicationPage from '../pages/public/JobApplicationPage'
import ClientPage from '../pages/public/ClientPage'
import ContactPage from '../pages/public/ContactPage'
import HomePage from '../pages/public/HomePage'
import ServicesPage from '../pages/public/ServicesPage'
import NotFoundPage from '../pages/NotFoundPage'

/**
 * Public company website routes, including the existing public Login page.
 * Internal HRMS workspaces and employee modules are not included.
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<CorporateLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="clients" element={<ClientPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="careers" element={<CareersPage />} />
        <Route path="careers/jobs/:vacancyId" element={<JobDetailPage />} />
        <Route
          path="careers/jobs/:vacancyId/apply"
          element={<JobApplicationPage />}
        />
      </Route>

      <Route path="assessment" element={<AssessmentPage />} />

      <Route path="login" element={<LoginPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
