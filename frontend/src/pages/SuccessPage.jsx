import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import ScrollCard from "../components/themed/ScrollCard.jsx";
import SealStampAnimation from "../components/themed/SealStampAnimation.jsx";
import TimerRing from "../components/themed/TimerRing.jsx";

function getPublicId(link) {
  const match = link.match(/\/v\/([^/?]+)/);
  return match?.[1] || "";
}

export default function SuccessPage() {
  const [params] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const link = params.get("link") || "";
  const expiresAt = params.get("expiresAt") || "";
  const publicId = useMemo(() => getPublicId(link), [link]);

  async function copyLink() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <Layout>
      <ScrollCard className="max-w-3xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="font-dojo text-sm uppercase tracking-[0.18em] text-gold">Sacred Seal Created</p>
            <h1 className="mt-2 text-3xl font-dojo font-extrabold">Your scroll is bound.</h1>
            <p className="mt-2 text-ink/70">Share the sealed link before the timer ring runs out.</p>
          </div>
          <SealStampAnimation label="Sealed" />
        </div>

        <div className="mt-8 bg-[#f7f1e8] border border-[#d8cab2] rounded-xl p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-ink/60">Generated Link</p>
          <p className="mt-2 break-all font-mono text-sm">{link || "No link found. Seal a new scroll."}</p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={copyLink}
              className="w-12 h-12 rounded-full bg-vermillion text-white font-dojo font-bold shadow-stamp text-xs"
            >
              {copied ? "Done" : "Copy"}
            </button>
            {publicId && (
              <Link to={`/v/${publicId}`} className="px-4 py-3 rounded-lg border border-[#c9bba5] text-sm">
                Open Retrieval Page
              </Link>
            )}
          </div>
        </div>

        {expiresAt && (
          <div className="mt-7">
            <TimerRing expiresAt={expiresAt} />
          </div>
        )}
      </ScrollCard>
    </Layout>
  );
}
