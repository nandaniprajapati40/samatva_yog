import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionProvider } from './context/MotionContext';
import { HomePage } from './pages/HomePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </MotionProvider>
  );
}
