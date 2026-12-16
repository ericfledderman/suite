import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import SolutionView from '../components/SolutionView.jsx'
import AuthLayout from '../layouts/AuthLayout/index.jsx'
import AuthScreen from '../layouts/AuthLayout/AuthScreen.jsx'
import RequireAuth from './RequireAuth.jsx'
import { defaultSolution, solutions } from '../schema/solutions/index.js'

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthLayout />}>
          <Route index element={<Navigate to="login" replace />} />
          <Route path="login" element={<AuthScreen mode="login" />} />
          <Route path="sign-up" element={<AuthScreen mode="signUp" />} />
          <Route path="forgot-password" element={<AuthScreen mode="forgotPassword" />} />
          <Route path="update-password" element={<AuthScreen mode="updatePassword" />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<Navigate to={`/${defaultSolution}`} replace />} />
          {Object.entries(solutions).map(([slug, solution]) => (
            <Route key={slug} path={`/${slug}/*`} element={<SolutionView solution={solution} />} />
          ))}
        </Route>
        <Route path="*" element={<Navigate to={`/${defaultSolution}`} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
