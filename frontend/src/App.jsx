import React from "react";
import { Route, Routes } from "react-router-dom";
import UploadPage from "./pages/UploadPage.jsx";
import ViewPage from "./pages/ViewPage.jsx";
import SuccessPage from "./pages/SuccessPage.jsx";
import ExpiredPage from "./pages/ExpiredPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<UploadPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/seal/success" element={<SuccessPage />} />
      <Route path="/expired" element={<ExpiredPage />} />
      <Route path="/v/:publicId" element={<ViewPage />} />
    </Routes>
  );
}
