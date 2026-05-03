import React, { useCallback, useEffect, useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import Login from "./components/Login";
import fetchModel from "./lib/fetchModelData";

import "./App.css";

function AppContent() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [photoRefreshKey, setPhotoRefreshKey] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  const loadUsers = useCallback(async () => {
    if (!user) {
      setUsers([]);
      return;
    }
    try {
      const data = await fetchModel("/user/list");
      setUsers(Array.isArray(data) ? data : []);
    } catch (_err) {
      setUsers([]);
    }
  }, [user]);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const current = await fetchModel("/admin/current");
        setUser(current);
      } catch (_err) {
        setUser(null);
      }
    };
    bootstrap();
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    navigate(`/users/${loggedInUser._id}`);
  };

  const handleLogout = async () => {
    try {
      await fetchModel("/admin/logout", { method: "POST" });
    } catch (_err) {
      // Ignore logout API errors and clear local state anyway.
    }
    setUser(null);
    setUsers([]);
    navigate("/login");
  };

  const handleAddPhoto = async (file) => {
    const formData = new FormData();
    formData.append("photo", file);
    await fetchModel("/photos/new", {
      method: "POST",
      body: formData,
      isFormData: true,
    });

    setPhotoRefreshKey((prev) => prev + 1);

    if (location.pathname.startsWith("/photos/")) {
      navigate(location.pathname);
    } else {
      navigate(`/photos/${user._id}`);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <TopBar user={user} onLogout={handleLogout} onAddPhoto={handleAddPhoto} />
      {!user ? (
        <div style={{ marginTop: "64px", flex: 1 }}>
          <Routes>
            <Route path="*" element={<Login onLogin={handleLogin} />} />
          </Routes>
        </div>
      ) : (
        <div style={{ marginTop: "70px", flex: 1 }}>
          <Grid container spacing={2} style={{ height: "100%" }}>
            <Grid item sm={3} xs={12}>
              <Paper className="main-grid-item">
                <UserList users={users} />
              </Paper>
            </Grid>
            <Grid item sm={9} xs={12}>
              <Paper className="main-grid-item">
                <Routes>
                  <Route path="/users/:userId" element={<UserDetail />} />
                  <Route
                    path="/photos/:userId"
                    element={<UserPhotos refreshKey={photoRefreshKey} user={user} />}
                  />
                  <Route path="*" element={<Navigate to={`/users/${user._id}`} replace />} />
                </Routes>
              </Paper>
            </Grid>
          </Grid>
        </div>
      )}
    </div>
  );
}

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;

