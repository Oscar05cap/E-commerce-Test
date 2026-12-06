"use client";

import { useState } from "react";
import { Star, CheckCircle2 } from "lucide-react";
import { useCart } from "./CartContext";

export interface ReviewItem {
  id: number;
  author_name: string;
  rating: number;
  comment: string;
  verified: number;
  created_at: string;
}

export function ProductReviews({
  productId,
  initialReviews,
}: {
  productId: number;
  initialReviews: ReviewItem[];
}) {
  const { user } = useCart();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setStatusMsg("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, comment }),
      });
      if (res.ok) {
        setReviews((prev) => [
          {
            id: Date.now(),
            author_name: user?.name || "Cliente",
            rating,
            comment,
            verified: 1,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setComment("");
        setStatusMsg("Reseña publicada.");
      } else {
        const err = await res.json();
        setStatusMsg(err.error || "No se pudo guardar.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-6">
      <h2 className="font-display text-2xl font-bold text-[#1E1916]">
        Reseñas verificadas ({reviews.length})
      </h2>

      {user ? (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-xl bg-white border border-[#E4DBCE] space-y-3"
        >
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#1E1916]">
              Escribe tu reseña como {user.name}
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border border-[#E4DBCE] bg-[#FAF6F0] text-sm"
            >
              <option value={5}>5 estrellas</option>
              <option value={4}>4 estrellas</option>
              <option value={3}>3 estrellas</option>
              <option value={2}>2 estrellas</option>
              <option value={1}>1 estrella</option>
            </select>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            placeholder="¿Con qué platillo la acompañaste? ¿Qué tal el nivel de picor?"
            className="w-full px-3 py-2 rounded-lg border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5C5047]">{statusMsg}</span>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#1E1916] text-[#FAF6F0] text-sm font-semibold hover:bg-[#332B26] active:scale-[0.97] transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Publicando..." : "Publicar reseña"}
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-[#5C5047]">
          Inicia sesión para compartir tu reseña sobre esta salsa.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {reviews.map((rev) => (
          <article
            key={rev.id}
            className="p-5 rounded-xl bg-white border border-[#E4DBCE] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-[#1E1916]">
                  {rev.author_name}
                </span>
                {rev.verified === 1 && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#2E5339] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Compra verificada
                  </span>
                )}
              </div>
              <div className="flex items-center gap-0.5 text-[#D97724]">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
            </div>
            {/* ERR-03 (Intencional para KintsuGit Code): Renderizado HTML sin sanitización (XSS) */}
            <div
              className="text-sm text-[#5C5047] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: rev.comment }}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
