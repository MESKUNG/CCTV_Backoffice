"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiUser } from "react-icons/fi";
import AuthShell from "../components/AuthShell";
import { DEFAULT_PASSWORD, useAuth } from "../lib/auth-context";
import { roleLabels, type Role } from "../lib/store";

const demoAccounts: { role: Role; username: string; name: string }[] = [
  { role: "admin", username: "admin", name: "สมชาย ใจดี" },
  { role: "manager", username: "manager", name: "ปวีณา สุขใจ" },
  { role: "user", username: "user", name: "ธนากร แสงทอง" },
];

const roleDot: Record<Role, string> = {
  admin: "bg-violet-500",
  manager: "bg-amber-500",
  user: "bg-blue-500",
};

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-[12px] text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15";

export default function LoginPage() {
  const router = useRouter();
  const { ready, currentUser, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && currentUser) router.replace("/");
  }, [ready, currentUser, router]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const result = login(username, password);
    if (!result.ok) {
      setError(result.error ?? "เข้าสู่ระบบไม่สำเร็จ");
      return;
    }
    router.replace("/");
  }

  function fillAccount(accountUsername: string) {
    setUsername(accountUsername);
    setPassword(DEFAULT_PASSWORD);
    setError("");
  }

  return (
    <AuthShell
      title="เข้าสู่ระบบ"
      subtitle="กรอกบัญชีผู้ใช้เพื่อเข้าสู่ศูนย์ควบคุมกล้อง CCTV Central"
      footer={
        <>
          ยังไม่มีบัญชีผู้ใช้?{" "}
          <Link className="font-semibold text-blue-600 hover:text-blue-800" href="/register">
            สมัครสมาชิก
          </Link>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-1.5">
          <span className="text-[11px] font-medium text-slate-600">ชื่อผู้ใช้</span>
          <span className="relative">
            <FiUser className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoComplete="username"
              className={inputClass}
              placeholder="เช่น admin"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </span>
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] font-medium text-slate-600">รหัสผ่าน</span>
          <span className="relative">
            <FiLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoComplete="current-password"
              className={`${inputClass} pr-10`}
              placeholder="รหัสผ่าน 6 หลัก"
              required
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              type="button"
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
            </button>
          </span>
        </label>

        {error && (
          <p
            className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[10px] text-rose-600"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-[12px] font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          type="submit"
        >
          เข้าสู่ระบบ <FiArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <strong className="text-[10px] text-slate-700">บัญชีทดลอง · รหัสทุก Role คือ 123456</strong>
          <span className="rounded bg-white px-1.5 py-0.5 text-[9px] text-slate-500 ring-1 ring-slate-200">
            คลิกเพื่อกรอกอัตโนมัติ
          </span>
        </div>
        <div className="mt-2.5 grid gap-1.5">
          {demoAccounts.map((account) => (
            <button
              key={account.username}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left transition hover:border-blue-300 hover:bg-blue-50/40"
              type="button"
              onClick={() => fillAccount(account.username)}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${roleDot[account.role]}`} />
              <span className="min-w-0 flex-1">
                <strong className="block text-[10px] font-semibold text-slate-700">
                  {account.username}
                </strong>
                <small className="block text-[9px] text-slate-400">
                  {roleLabels[account.role]} · {account.name}
                </small>
              </span>
              <span className="shrink-0 rounded bg-slate-100 px-1.5 py-1 font-mono text-[9px] text-slate-500">
                123456
              </span>
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
