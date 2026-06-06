import { useEffect, useState } from "react";
import { apiUrl } from "../lib/api";
import { FullDatabase } from "../types";

export function useDb() {
  const [db, setDb] = useState<FullDatabase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDb = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl("/api/db"));
      if (!res.ok) throw new Error("Failed to load databases");
      const data: FullDatabase = await res.json();
      setDb(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Something went wrong loading configuration.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDb();
  }, []);

  const updateDbSection = async (section: keyof FullDatabase, payload: any) => {
    try {
      const res = await fetch(apiUrl(`/api/db/${section}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Failed to update database ${section}`);
      const result = await res.json();
      if (result.success) {
        setDb((prev) => {
          if (!prev) return prev;
          return { ...prev, [section]: payload };
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const resetDb = async () => {
    try {
      const res = await fetch(apiUrl("/api/db/reset"), { method: "POST" });
      if (!res.ok) throw new Error("Failed to reset database");
      const result = await res.json();
      if (result.success) {
        setDb(result.db);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return { db, loading, error, refresh: fetchDb, updateDbSection, resetDb };
}
