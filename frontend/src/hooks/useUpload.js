import { useCallback, useState } from "react";
import { apiBase } from "../utils/api.js";

export default function useUpload(token) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const submit = useCallback(async ({ mode, text, file, expiresAt, password, oneTime, maxViews }) => {
    setError("");
    setResult(null);
    setLoading(true);

    try {
      let response;
      if (mode === "file") {
        const form = new FormData();
        form.append("file", file);
        if (expiresAt) form.append("expiresAt", expiresAt);
        if (password) form.append("password", password);
        if (oneTime) form.append("oneTime", "true");
        if (maxViews) form.append("maxViews", maxViews);
        response = await fetch(`${apiBase}/api/uploads`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: form
        });
      } else {
        response = await fetch(`${apiBase}/api/uploads`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            text,
            expiresAt: expiresAt || undefined,
            password: password || undefined,
            oneTime: oneTime || undefined,
            maxViews: maxViews ? Number(maxViews) : undefined
          })
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { loading, error, result, submit };
}
