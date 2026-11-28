"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/hooks/useAuthStore";

export function AdminSessionProvider() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const setAdminEditMode = useAuthStore((s) => s.setAdminEditMode);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("3k-admin-edit-mode");
      if (saved === "0") {
        setAdminEditMode(false);
      } else if (saved === "1") {
        setAdminEditMode(true);
      }
    } catch {
      // Ignore storage access errors
    }
    fetchMe();
  }, [fetchMe, setAdminEditMode]);

  return null;
}
