import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import SolutionView from '../components/SolutionView.jsx'
import { defaultSolution, solutions } from '../schema/solutions/index.js'

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={`/${defaultSolution}`} replace />} />
        {Object.entries(solutions).map(([slug, solution]) => (
          <Route key={slug} path={`/${slug}/*`} element={<SolutionView solution={solution} />} />
        ))}
        <Route path="*" element={<Navigate to={`/${defaultSolution}`} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
