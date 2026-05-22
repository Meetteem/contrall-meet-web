import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const API_URL = 'https://contrall-backend.onrender.com';

export const AuthProvider = ({ children }) => {
  const [user, setUser]                     = useState(null);
  const [projects, setProjects]             = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading]               = useState(true);

  // ── Refresh projects from API (call after create/delete project) ──
  const refreshProjects = useCallback(async () => {
    const token = localStorage.getItem('contrall_token');
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = res.data.data || [];
      setProjects(list);
      localStorage.setItem('contrall_projects', JSON.stringify(list));

      // Keep selected project in sync
      setSelectedProject(prev => {
        if (!prev) return list[0] || null;
        const still = list.find(p => p.id === prev.id);
        return still || list[0] || null;
      });
    } catch (e) {
      console.error('refreshProjects failed', e);
    }
  }, []);

  const updateSelectedProject = (project) => {
    setSelectedProject(project);
    localStorage.setItem('selected_project', JSON.stringify(project));
  };

  // ── Restore session on mount ──
  useEffect(() => {
    const storedUser     = localStorage.getItem('contrall_owner');
    const storedProjects = localStorage.getItem('contrall_projects');
    const storedSelected = localStorage.getItem('selected_project');

    if (storedUser) {
      try { setUser(JSON.parse(storedUser)); } catch {}
    }
    if (storedProjects) {
      try {
        const parsed = JSON.parse(storedProjects);
        setProjects(parsed);
        if (storedSelected) {
          try {
            const sel = JSON.parse(storedSelected);
            const stillExists = parsed.find(p => p.id === sel.id);
            setSelectedProject(stillExists || parsed[0] || null);
          } catch { setSelectedProject(parsed[0] || null); }
        } else if (parsed.length > 0) {
          setSelectedProject(parsed[0]);
          localStorage.setItem('selected_project', JSON.stringify(parsed[0]));
        }
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = (userData, token, projectsList) => {
    const ownerProjects = projectsList?.filter(p => p.role_name === 'Owner') || [];
    if (ownerProjects.length === 0) throw new Error('Access denied: Only Owners can access this dashboard.');

    setUser(userData);
    setProjects(projectsList);
    const first = ownerProjects[0];
    setSelectedProject(first);

    localStorage.setItem('contrall_owner',    JSON.stringify(userData));
    localStorage.setItem('contrall_token',    token);
    localStorage.setItem('contrall_projects', JSON.stringify(projectsList));
    localStorage.setItem('selected_project',  JSON.stringify(first));
  };

  const logout = () => {
    setUser(null); setProjects([]); setSelectedProject(null);
    ['contrall_owner','contrall_token','contrall_projects','selected_project'].forEach(k => localStorage.removeItem(k));
  };

  return (
    <AuthContext.Provider value={{
      user, projects, selectedProject,
      updateSelectedProject, refreshProjects,
      login, logout,
      isAuthenticated: !!user,
      loading,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
