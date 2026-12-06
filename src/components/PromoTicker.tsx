"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";

const PROMO_MESSAGES = [
  "Lote fresco de Habanero Negro Tatemado recién salido del comal",
  "Envío gratis en todo México en pedidos desde $600 MXN",
  "Usa el cupón MILPA15 para 15% de descuento en compras desde $300 MXN",
];

// FIXED ERR-11: Limpieza de intervalo en useEffect, const/let, === estricto y key estable
export function PromoTicker() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const intervalMs = 4500;
    const timerId = setInterval(() => {
      setActiveIndex((prev) => {
        const next = prev + 1;
        if (next === PROMO_MESSAGES.length) {
          return 0;
        }
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timerId);
  }, []);

  return (
    <div className="rounded-xl bg-[#F4ECE1] border border-[#E4DBCE] px-4 py-2.5 flex items-center justify-between gap-4 text-xs text-[#5C5047]">
      <div className="flex items-center gap-2 min-w-0">
        <Flame className="w-3.5 h-3.5 text-[#B83B24] shrink-0" />
        <p className="font-medium text-[#1E1916] truncate transition-opacity duration-200">
          {PROMO_MESSAGES[activeIndex]}
        </p>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 shrink-0">
        {PROMO_MESSAGES.map((message, index) => (
          <button
            key={message}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Mensaje ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
              activeIndex === index
                ? "w-5 bg-[#B83B24]"
                : "w-1.5 bg-[#D5C8B8] hover:bg-[#A99884]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
