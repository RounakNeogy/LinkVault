import React from "react";

export default function MyUploadsPanel({ items, loading, error, onDelete }) {
  return (
    <section className="bg-parchment border border-[#d8cab2] rounded-2xl p-6 shadow-[0_12px_36px_rgba(31,31,31,0.08)]">
      <p className="font-dojo text-xs uppercase tracking-[0.18em] text-gold">Archive</p>
      <h2 className="text-xl font-dojo font-bold text-ink mt-1">My Scrolls</h2>
      {loading && <p className="mt-3 text-sm text-ink/60">Loading...</p>}
      {error && <p className="mt-3 text-sm text-vermillion">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="mt-3 text-sm text-ink/60">No uploads yet.</p>
      )}
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.publicId}
            className="border border-[#d8cab2] bg-[#f7f1e8] rounded-xl p-3 flex items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium break-all">{item.publicId}</p>
              <p className="text-xs text-ink/60">
                {item.type === "file" ? item.fileName || "File" : "Text"} • {item.status} • Views:{" "}
                {item.views}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                className="px-3 py-1 rounded border border-[#c9bba5] text-ink text-sm"
                href={`/v/${item.publicId}`}
              >
                Open
              </a>
              <button
                type="button"
                className="px-3 py-1 rounded border border-[#bc2f32]/40 text-vermillion text-sm"
                onClick={() => onDelete(item.publicId)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
