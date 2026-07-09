import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import TheoryPage from './components/TheoryPage';
import ApparatusPage from './components/ApparatusPage';
import SimulationPage from './components/SimulationPage';
import ResultsPage from './components/ResultsPage';
import ChatbotWidget from './components/ChatbotWidget';

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<Navigate to="/simulation" replace />} />
        <Route path="/theory" element={<TheoryPage />} />
        <Route path="/apparatus" element={<ApparatusPage />} />
        <Route path="/simulation" element={<SimulationPage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Routes>
      <ChatbotWidget />
    </BrowserRouter>
  );
}

