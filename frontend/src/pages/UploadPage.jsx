import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import ScrollCard from "../components/themed/ScrollCard.jsx";
import HankoStampButton from "../components/themed/HankoStampButton.jsx";
import ThemedSelect from "../components/themed/ThemedSelect.jsx";
import useUpload from "../hooks/useUpload.js";
import useMyUploads from "../hooks/useMyUploads.js";
import MyUploadsPanel from "../components/upload/MyUploadsPanel.jsx";
import { useAuthContext } from "../context/AuthContext.jsx";

function addMinutes(minutes) {
  return new Date(Date.now() + minutes * 60 * 1000).toISOString();
}

function getExpiryIso(preset) {
  if (preset === "30m") return addMinutes(30);
  if (preset === "1h") return addMinutes(60);
  if (preset === "24h") return addMinutes(24 * 60);
  if (preset === "7d") return addMinutes(7 * 24 * 60);
  return addMinutes(10);
}

export default function UploadPage() {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [expiryPreset, setExpiryPreset] = useState("10m");
  const [password, setPassword] = useState("");
  const [oneTime, setOneTime] = useState(false);
  const [maxViews, setMaxViews] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const { token, isAuthenticated } = useAuthContext();
  const { loading, error, result, submit } = useUpload(token);
  const { items, loading: archiveLoading, error: archiveError, remove, load } = useMyUploads(token);
  const expiryOptions = [
    { value: "10m", label: "10 minutes" },
    { value: "30m", label: "30 minutes" },
    { value: "1h", label: "1 hour" },
    { value: "24h", label: "24 hours" },
    { value: "7d", label: "7 days" }
  ];

  const canSubmit = useMemo(() => (mode === "text" ? text.trim().length > 0 : Boolean(file)), [mode, text, file]);

  async function handleSubmit(e) {
    e.preventDefault();
    // Backend expects absolute timestamp, so presets convert to ISO date-time.
    await submit({
      mode,
      text,
      file,
      expiresAt: getExpiryIso(expiryPreset),
      password,
      oneTime,
      maxViews
    });
    await load();
  }

  function handleSeal() {
    formRef.current?.requestSubmit();
  }

  async function handleDelete(publicId) {
    try {
      setDeleteError("");
      await remove(publicId);
    } catch (err) {
      setDeleteError(err.message || "Delete failed");
    }
  }

  React.useEffect(() => {
    if (!result?.link) return;
    const params = new URLSearchParams();
    params.set("link", result.link);
    params.set("expiresAt", result.expiresAt);
    navigate(`/seal/success?${params.toString()}`);
  }, [result, navigate]);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-5">
        <ScrollCard className="relative overflow-hidden">
          <div className="pointer-events-none absolute -top-5 -right-3 text-4xl text-[#bc2f32]/20">✿</div>
          <div className="pointer-events-none absolute -bottom-4 -left-2 text-5xl text-[#bc2f32]/15">✿</div>

          <div className="rounded-xl border border-[#d8cab2] bg-gradient-to-b from-[#f7f1e8] to-[#f3eadf] px-5 py-6 md:px-7 md:py-7">
            <p className="font-dojo text-xs uppercase tracking-[0.2em] text-gold">LinkVault</p>
            <h1 className="mt-1 text-2xl font-dojo font-extrabold text-ink">Seal a Scroll</h1>
            <p className="mt-1 text-sm text-ink/65">
              Write a secret scroll or upload a file, then seal it with your hanko.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setMode("text")}
                className={`px-4 py-2 border rounded-full text-sm font-medium ${
                  mode === "text" ? "bg-ink text-parchment border-ink" : "border-[#bca888] text-ink bg-[#f7efe3]"
                }`}
              >
                Text Scroll
              </button>
              <button
                type="button"
                onClick={() => setMode("file")}
                className={`px-4 py-2 border rounded-full text-sm font-medium ${
                  mode === "file" ? "bg-ink text-parchment border-ink" : "border-[#bca888] text-ink bg-[#f7efe3]"
                }`}
              >
                File Scroll
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="mt-7 space-y-6">
              {mode === "text" ? (
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full h-72 bg-[#f8f2e9] border border-[#ccb893] rounded-2xl p-6 text-base leading-relaxed placeholder:text-slate-400"
                />
              ) : (
                <label className="block border border-dashed border-[#bda781] bg-[#f8f2e9] rounded-2xl p-12 cursor-pointer text-center">
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    accept=".txt,.png,.jpg,.jpeg,.gif,.pdf"
                  />
                  <span className="text-sm text-ink/75">{file ? file.name : "Choose a file for sealing"}</span>
                </label>
              )}
              {mode === "file" && (
                <p className="text-sm text-ink/60">
                  Allowed: .txt, .png, .jpg, .jpeg, .gif, .pdf • Max size: 10MB
                </p>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                <div>
                  <label className="block text-sm font-semibold tracking-wide text-ink/80">Expiry</label>
                  <ThemedSelect
                    className="mt-2"
                    value={expiryPreset}
                    onChange={setExpiryPreset}
                    options={expiryOptions}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold tracking-wide text-ink/80">
                    Password-protected link
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-2 w-full bg-[#f8f2e9] border border-[#ccb893] rounded-xl px-4 py-3 text-sm"
                    placeholder="Optional password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold tracking-wide text-ink/80">
                    Maximum views/downloads
                  </label>
                  <input
                    type="number"
                    min="1"
                    disabled={oneTime}
                    value={maxViews}
                    onChange={(e) => setMaxViews(e.target.value)}
                    className="mt-2 w-full bg-[#f8f2e9] border border-[#ccb893] rounded-xl px-4 py-3 text-sm disabled:opacity-50"
                    placeholder={oneTime ? "Disabled for one-time link" : "Optional limit"}
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-3 text-sm text-ink/85">
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-[#bca888]"
                  checked={oneTime}
                  onChange={(e) => {
                    setOneTime(e.target.checked);
                    if (e.target.checked) setMaxViews("");
                  }}
                />
                One-time view link
              </label>

              <div className="h-px bg-gradient-to-r from-transparent via-[#1f1f1f]/30 to-transparent" />

              {error && <p className="text-sm text-vermillion">{error}</p>}

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs tracking-[0.24em] uppercase text-ink/55">Press to mark the scroll</p>
                </div>
                <HankoStampButton disabled={!canSubmit || loading} onSeal={handleSeal}>
                  Seal
                </HankoStampButton>
              </div>
            </form>
          </div>
        </ScrollCard>
        {isAuthenticated && (
          <>
            {deleteError && <p className="text-sm text-vermillion">{deleteError}</p>}
            <MyUploadsPanel
              items={items}
              loading={archiveLoading}
              error={archiveError}
              onDelete={handleDelete}
            />
          </>
        )}
      </div>
    </Layout>
  );
}
