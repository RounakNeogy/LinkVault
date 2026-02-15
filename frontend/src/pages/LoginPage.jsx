import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import AuthFormCard from "../components/auth/AuthFormCard.jsx";
import { useAuthContext } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login, error, loading } = useAuthContext();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  return (
    <Layout>
      <AuthFormCard mode="login" loading={loading} error={error} onSubmit={login} />
    </Layout>
  );
}
