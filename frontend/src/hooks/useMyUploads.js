import { useCallback, useEffect, useState } from "react";
import { authHeaders, fetchJson } from "../utils/api.js";

export default function useMyUploads(token) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await fetchJson("/api/uploads/mine", {
        headers: authHeaders(token)
      });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || "Failed to load uploads");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const remove = useCallback(async (publicId) => {
    await fetchJson(`/api/uploads/${publicId}`, {
      method: "DELETE",
      headers: authHeaders(token)
    });
    setItems((prev) => prev.filter((item) => item.publicId !== publicId));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, loading, error, load, remove };
}
