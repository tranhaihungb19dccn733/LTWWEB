import React, { useRef, useState } from "react";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useLocation } from "react-router-dom";

import "./styles.css";

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar({ user, onLogout, onAddPhoto }) {
    const location = useLocation();
    const pathname = location.pathname;
    const [uploadError, setUploadError] = useState("");
    const inputRef = useRef(null);

    let context = "";
    if (pathname.startsWith("/users/")) {
      context = "Chi tiết người dùng";
    } else if (pathname.startsWith("/photos/")) {
      context = "Ảnh người dùng";
    } else if (pathname === "/login") {
      context = "Vui lòng đăng nhập";
    }

    const triggerUpload = () => {
      if (inputRef.current) {
        inputRef.current.click();
      }
    };

    const handleFileChosen = async (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      try {
        setUploadError("");
        await onAddPhoto(file);
      } catch (err) {
        setUploadError(err.message || "Tải ảnh lên thất bại");
      } finally {
        event.target.value = "";
      }
    }

    return (
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar>
          <Typography variant="h6" style={{ flexGrow: 1 }}>
            {user ? `Xin chào ${user.first_name}` : "Vui lòng đăng nhập"}
          </Typography>
          <Typography variant="h6" style={{ marginRight: 16 }}>
            {context}
          </Typography>
          {user && (
            <>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChosen}
              />
              <Button color="inherit" onClick={triggerUpload}>
                Thêm ảnh
              </Button>
              <Button color="inherit" onClick={onLogout}>
                Đăng xuất
              </Button>
            </>
          )}
        </Toolbar>
        {uploadError && (
          <Typography variant="body2" sx={{ px: 2, pb: 1, color: "#ffebee" }}>
            {uploadError}
          </Typography>
        )}
      </AppBar>
    );
}

export default TopBar;
