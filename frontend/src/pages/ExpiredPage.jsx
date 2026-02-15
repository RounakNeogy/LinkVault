import React from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import ScrollCard from "../components/themed/ScrollCard.jsx";

export default function ExpiredPage() {
  return (
    <Layout>
      <ScrollCard className="max-w-2xl mx-auto animate-ash-fade text-center">
        <p className="font-dojo text-sm uppercase tracking-[0.18em] text-gold">Scroll Expired</p>
        <h1 className="mt-3 text-3xl font-dojo font-extrabold text-ink">This Scroll Has Returned to Ash.</h1>
        <p className="mt-3 text-ink/70">Its seal has dissolved and the contents can no longer be retrieved.</p>
        <Link
          to="/"
          className="inline-block mt-8 px-6 py-3 rounded-lg bg-vermillion text-white font-dojo font-bold shadow-stamp"
        >
          Seal a New Scroll
        </Link>
      </ScrollCard>
    </Layout>
  );
}
