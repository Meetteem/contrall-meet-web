import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import './index.css';
import ProjectsPage from './pages/Projects';
import MaterialsPage from './pages/Materials';
import MachineryPage from './pages/Machinery';
import ExpensesPage from './pages/Expense';
import DPRPage from './pages/DailyReports';
import TeamPage from './pages/Team';
import ChatPage from './pages/Chat';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="materials" element={<MaterialsPage />} />
            <Route path="machinery" element={<MachineryPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="dpr" element={<DPRPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="chat" element={<ChatPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
