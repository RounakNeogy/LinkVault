import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import AuthFormCard from "../components/auth/AuthFormCard.jsx";
import { useAuthContext } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, register, error, loading } = useAuthContext();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  return (
    <Layout>
      <AuthFormCard mode="register" loading={loading} error={error} onSubmit={register} />
    </Layout>
  );
}
