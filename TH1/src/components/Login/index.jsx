import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Divider,
} from "@mui/material";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function Login({ onLogin }) {
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeForm, setActiveForm] = useState("");

  const [registerForm, setRegisterForm] = useState({
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoginError("");
      const user = await fetchModel("/admin/login", {
        method: "POST",
        body: { login_name: loginName, password: loginPassword },
      });
      onLogin(user);
    } catch (err) {
      setLoginError(err.message || "Đăng nhập thất bại");
    }
  };

  const handleRegisterChange = (key, value) => {
    setRegisterForm((prev) => ({ ...prev, [key]: value }));
  };

  const clearRegisterForm = () => {
    setRegisterForm({
      login_name: "",
      password: "",
      confirm_password: "",
      first_name: "",
      last_name: "",
      location: "",
      description: "",
      occupation: "",
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");

    if (registerForm.password !== registerForm.confirm_password) {
      setRegisterError("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      const payload = {
        login_name: registerForm.login_name,
        password: registerForm.password,
        first_name: registerForm.first_name,
        last_name: registerForm.last_name,
        location: registerForm.location,
        description: registerForm.description,
        occupation: registerForm.occupation,
      };
      await fetchModel("/user", { method: "POST", body: payload });
      clearRegisterForm();
      setRegisterSuccess("Đăng ký thành công. Bạn có thể đăng nhập ngay.");
    } catch (err) {
      setRegisterError(err.message || "Đăng ký thất bại");
    }
  };

  return (
    <Box
      className="login-container"
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
      }}
    >
      <Paper
        elevation={3}
        sx={{
          padding: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          maxWidth: 400,
          width: "100%",
        }}
      >
        <Typography component="h1" variant="h5">
          Chào mừng bạn
        </Typography>
        {!activeForm && (
          <Box sx={{ mt: 2, width: "100%" }}>
            <Button
              fullWidth
              variant="contained"
              sx={{ mb: 1 }}
              onClick={() => setActiveForm("login")}
            >
              Đăng nhập
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setActiveForm("register")}
            >
              Đăng ký tài khoản mới
            </Button>
          </Box>
        )}

        {activeForm === "login" && (
          <Box component="form" onSubmit={handleLogin} sx={{ mt: 2, width: "100%" }}>
            <TextField
              margin="normal"
              required
              fullWidth
              label="Tên đăng nhập"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              autoFocus
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label="Mật khẩu"
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
            {loginError && (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {loginError}
              </Typography>
            )}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 1 }}
            >
              Đăng nhập
            </Button>
            <Button fullWidth variant="text" onClick={() => setActiveForm("")}>
              Quay lại
            </Button>
          </Box>
        )}

        {activeForm === "register" && <Divider sx={{ width: "100%", my: 2 }} />}

        {activeForm === "register" && (
          <Typography component="h2" variant="h6" sx={{ width: "100%" }}>
            Đăng ký tài khoản mới
          </Typography>
        )}

        {activeForm === "register" && (
          <Box component="form" onSubmit={handleRegister} sx={{ mt: 1, width: "100%" }}>
            <TextField margin="normal" required fullWidth label="Tên đăng nhập" value={registerForm.login_name} onChange={(e) => handleRegisterChange("login_name", e.target.value)} />
            <TextField margin="normal" required fullWidth label="Tên" value={registerForm.first_name} onChange={(e) => handleRegisterChange("first_name", e.target.value)} />
            <TextField margin="normal" required fullWidth label="Họ" value={registerForm.last_name} onChange={(e) => handleRegisterChange("last_name", e.target.value)} />
            <TextField margin="normal" required fullWidth type="password" label="Mật khẩu" value={registerForm.password} onChange={(e) => handleRegisterChange("password", e.target.value)} />
            <TextField margin="normal" required fullWidth type="password" label="Nhập lại mật khẩu" value={registerForm.confirm_password} onChange={(e) => handleRegisterChange("confirm_password", e.target.value)} />
            <TextField margin="normal" fullWidth label="Địa điểm" value={registerForm.location} onChange={(e) => handleRegisterChange("location", e.target.value)} />
            <TextField margin="normal" fullWidth label="Mô tả" value={registerForm.description} onChange={(e) => handleRegisterChange("description", e.target.value)} />
            <TextField margin="normal" fullWidth label="Nghề nghiệp" value={registerForm.occupation} onChange={(e) => handleRegisterChange("occupation", e.target.value)} />

            {registerError && (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {registerError}
              </Typography>
            )}
            {registerSuccess && (
              <Typography color="success.main" variant="body2" sx={{ mt: 1 }}>
                {registerSuccess}
              </Typography>
            )}

            <Button type="submit" fullWidth variant="outlined" sx={{ mt: 2, mb: 1 }}>
              Đăng ký
            </Button>
            <Button fullWidth variant="text" onClick={() => setActiveForm("")}>
              Quay lại
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default Login;
