import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { PlayPage } from './pages/Play';
import { LeaderboardPage } from './pages/Leaderboard';
import { ProfilePage } from './pages/Profile';
import { LoginPage } from './pages/Login';
import { RegisterPage } from './pages/Register';
import { ArchitectureDocPage } from './pages/ArchitectureDoc';
import { ThemeExplainerModal } from './components/ThemeExplainerModal';

export function App() {
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-container">
          <Navbar onOpenThemeModal={() => setIsThemeModalOpen(true)} />
          <main className="main-content container">
            <Routes>
              <Route path="/" element={<PlayPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/architecture" element={<ArchitectureDocPage />} />
            </Routes>
          </main>

          <footer className="footer container">
            <p>
              Fish Hunter &bull; CIS045-3 Distributed Service Architectures Coursework &bull; University of Bedfordshire
            </p>
          </footer>

          <ThemeExplainerModal
            isOpen={isThemeModalOpen}
            onClose={() => setIsThemeModalOpen(false)}
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
