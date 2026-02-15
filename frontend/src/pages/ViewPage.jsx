import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import PasswordPrompt from "../components/view/PasswordPrompt.jsx";
import ScrollReveal from "../components/themed/ScrollReveal.jsx";
import useContent from "../hooks/useContent.js";
import { apiBase } from "../utils/api.js";

export default function ViewPage() {
  const navigate = useNavigate();
  const { publicId } = useParams();
  const [passwordInput, setPasswordInput] = useState("");
  const [submittedPassword, setSubmittedPassword] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const { state, setState, refetch } = useContent(publicId, submittedPassword);

  useEffect(() => {
    if (state.status === "error" && state.message?.toLowerCase().includes("expired")) {
      navigate("/expired");
    }
  }, [state, navigate]);

  function copyText() {
    if (state.status === "ready" && state.data.type === "text") {
      navigator.clipboard.writeText(state.data.text || "");
    }
  }

  async function retryWithPassword() {
    setState({ status: "loading" });
    if (passwordInput === submittedPassword) {
      await refetch();
      return;
    }
    setSubmittedPassword(passwordInput);
  }

  async function downloadFile() {
    if (state.status !== "ready" || state.data.type !== "file") return;
    setDownloadError("");
    setIsDownloading(true);
    try {
      const response = await fetch(`${apiBase}${state.data.downloadUrl}`, {
        headers: submittedPassword ? { "x-linkvault-password": submittedPassword } : undefined
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Download failed");
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = state.data.fileName || publicId;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setDownloadError(err.message || "Download failed");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Layout>
      <ScrollReveal className="relative max-w-4xl mx-auto">
        <div className="pointer-events-none absolute -left-2 top-10 text-[#bc2f32]/25 text-4xl">✿</div>
        <div className="pointer-events-none absolute -right-2 top-20 text-[#bc2f32]/25 text-5xl">✿</div>
        <div className="pointer-events-none absolute left-4 bottom-12 text-[#bc2f32]/25 text-4xl">✿</div>

        <div className="mx-auto w-full max-w-[430px]">
          <div className="h-9 rounded-full border border-[#8b5f3d] bg-gradient-to-b from-[#d7be9a] to-[#c59f72] shadow-[inset_0_2px_3px_rgba(255,255,255,0.45)]" />
          <div className="rounded-b-md border-x border-[#8b5f3d] bg-[#f5efe6] px-7 py-8 shadow-[0_16px_44px_rgba(31,31,31,0.16)]">
            <p className="font-dojo text-sm uppercase tracking-[0.22em] text-gold text-center">Retrieval</p>
            <h1 className="mt-2 text-4xl font-dojo font-extrabold text-center">Secret Scroll</h1>
            <p className="text-sm text-ink/70 mt-2 text-center">ID: {publicId}</p>

            {state.status === "loading" && <p className="mt-8 text-center">Unrolling scroll...</p>}
            {state.status === "pending" && (
              <p className="mt-8 text-sm text-ink/70 text-center">{state.message}</p>
            )}
            {state.status === "error" && (
              <div className="mt-8 space-y-3">
                <p className="text-sm text-vermillion text-center">{state.message}</p>
                {state.message?.toLowerCase().includes("password") && (
                  <div className="flex justify-center">
                    <PasswordPrompt
                      password={passwordInput}
                      setPassword={setPasswordInput}
                      onUnlock={retryWithPassword}
                    />
                  </div>
                )}
              </div>
            )}

            {state.status === "ready" && state.data.type === "text" && (
              <div className="mt-8">
                <pre className="whitespace-pre-wrap bg-[#f7f1e8] border border-[#d8cab2] rounded-xl p-4 font-mono text-sm">
                  {state.data.text}
                </pre>
                <div className="mt-4 flex items-center justify-between">
                  <button className="px-4 py-2 rounded bg-ink text-parchment text-sm" onClick={copyText}>
                    Copy Text
                  </button>
                  <span className="w-10 h-10 rounded-md bg-vermillion text-white grid place-items-center font-dojo">
                    印
                  </span>
                </div>
              </div>
            )}

            {state.status === "ready" && state.data.type === "file" && (
              <div className="mt-8">
                <p className="text-sm text-ink/70">File: {state.data.fileName}</p>
                <div className="mt-4 flex items-center justify-between">
                  <button
                    type="button"
                    className="inline-block px-4 py-2 rounded bg-ink text-parchment text-sm disabled:opacity-60"
                    onClick={downloadFile}
                    disabled={isDownloading}
                  >
                    {isDownloading ? "Downloading..." : "Download Scroll File"}
                  </button>
                  <span className="w-10 h-10 rounded-md bg-vermillion text-white grid place-items-center font-dojo">
                    印
                  </span>
                </div>
                {downloadError && <p className="mt-3 text-sm text-vermillion">{downloadError}</p>}
              </div>
            )}
          </div>
          <div className="h-9 rounded-full border border-[#8b5f3d] bg-gradient-to-b from-[#d7be9a] to-[#c59f72] shadow-[inset_0_2px_3px_rgba(255,255,255,0.45)]" />
        </div>
      </ScrollReveal>
    </Layout>
  );
}
