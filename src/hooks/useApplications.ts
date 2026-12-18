"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ApplicationInput, JobApplication } from "@/lib/types";

/**
 * Loads applications from the API and exposes create/update/remove.
 * Updates and deletes are optimistic: the UI changes immediately and
 * rolls back if the server rejects the change.
 */
export function useApplications() {
  const [items, setItems] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.list());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const create = useCallback(async (input: ApplicationInput) => {
    const created = await api.create(input);
    setItems((prev) => [created, ...prev]);
    return created;
  }, []);

  const update = useCallback(
    async (id: string, patch: Partial<ApplicationInput>) => {
      let previous: JobApplication | undefined;
      setItems((prev) =>
        prev.map((a) => {
          if (a.id !== id) return a;
          previous = a;
          return { ...a, ...patch };
        }),
      );
      try {
        const saved = await api.update(id, patch);
        setItems((prev) => prev.map((a) => (a.id === id ? saved : a)));
        return saved;
      } catch (e) {
        if (previous) {
          const restore = previous;
          setItems((prev) => prev.map((a) => (a.id === id ? restore : a)));
        }
        throw e;
      }
    },
    [],
  );

  const remove = useCallback(async (id: string) => {
    let snapshot: JobApplication[] = [];
    setItems((prev) => {
      snapshot = prev;
      return prev.filter((a) => a.id !== id);
    });
    try {
      await api.remove(id);
    } catch (e) {
      setItems(snapshot);
      throw e;
    }
  }, []);

  const reset = useCallback(async () => {
    await api.reset?.();
    await load();
  }, [load]);

  return { items, loading, error, reload: load, create, update, remove, reset };
}
