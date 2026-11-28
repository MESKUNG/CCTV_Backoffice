"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FiCamera } from "react-icons/fi";
import Dashboard from "./Dashboard";
import { useAuth } from "./lib/auth-context";

export default function Home() {
  const router = useRouter();
  const { ready, currentUser } = useAuth();

  useEffect(() => {
    if (ready && !currentUser) router.replace("/login");
  }, [ready, currentUser, router]);

  if (!ready || !currentUser) {
    return (
      <div className="dashboard-theme grid min-h-screen place-items-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <span className="grid h-12 w-12 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <FiCamera className="h-6 w-6" />
          </span>
          <span className="h-1 w-24 overflow-hidden rounded-full bg-slate-200">
            <span className="block h-full w-1/2 animate-pulse rounded-full bg-blue-500" />
          </span>
          <p className="text-[11px]">กำลังตรวจสอบสิทธิ์การใช้งาน...</p>
        </div>
      </div>
    );
  }

  return <Dashboard />;
}
