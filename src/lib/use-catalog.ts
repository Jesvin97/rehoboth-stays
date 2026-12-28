"use client";

import { useEffect, useState } from "react";
import type { Catalog } from "./catalog-types";

/** The dashboard's add-ons, GST, refund tiers and gateway fee. null until loaded. */
export function useCatalog(): Catalog | null {
  const [c, setC] = useState<Catalog | null>(null);
  useEffect(() => {
    let stop = false;
    fetch("/api/catalog", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (!stop) setC(j); }).catch(() => {});
    return () => { stop = true; };
  }, []);
  return c;
}
