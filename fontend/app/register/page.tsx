"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiCheck, FiEye, FiEyeOff, FiLock, FiUser, FiUserPlus } from "react-icons/fi";
import AuthShell from "../components/AuthShell";
import { DEFAULT_PASSWORD, useAuth } from "../lib/auth-context";
import {
  ZONE_KEYS,
  roleLabels,
  zones,
  type Role,
  type ZoneKey,
} from "../lib/store";

const roleDescriptions: Record<Role, string> = {
  admin: "จัดการผู้ใช้ สิทธิ์รายโซน และเพิ่ม/แก้ไขกล้อง",
  manager: "ดูแลกล้องและติดตามงานแจ้งซ่อม",
  user: "ดูกล้อง ภาพย้อนหลัง และแจ้งซ่อมในโซนที่ได้รับสิทธิ์",
};

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-[12px] text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15";

export default function RegisterPage() {
  const router = useRouter();
  const { ready, currentUser, register } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>("user");
  const [selectedZones, setSelectedZones] = useState<ZoneKey[]>(["A", "B"]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && currentUser) router.replace("/");
  }, [ready, currentUser, router]);

  function toggleZone(zone: ZoneKey) {
    setSelectedZones((current) =>
      current.includes(zone) ? current.filter((item) => item !== zone) : [...current, zone],
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const result = register({
      name,
      username,
      password,
      role,
      zones: role === "user" ? selectedZones : [...ZONE_KEYS],
    });
    if (!result.ok) {
      setError(result.error ?? "สมัครสมาชิกไม่สำเร็จ");
      return;
    }
    router.replace("/");
  }

  return (
    <AuthShell
      title="สมัครสมาชิก"
      subtitle="สร้างบัญชีผู้ใช้งาน CCTV Central และเลือก Role ที่ต้องการ"
      footer={
        <>
          มีบัญชีอยู่แล้ว?{" "}
          <Link className="font-semibold text-blue-600 hover:text-blue-800" href="/login">
            เข้าสู่ระบบ
          </Link>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-1.5">
          <span className="text-[11px] font-medium text-slate-600">ชื่อ-นามสกุล</span>
          <span className="relative">
            <FiUser className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoComplete="name"
              className={inputClass}
              placeholder="เช่น สมชาย ใจดี"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </span>
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] font-medium text-slate-600">ชื่อผู้ใช้</span>
          <span className="relative">
            <FiUserPlus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoComplete="username"
              className={inputClass}
              placeholder="a-z, 0-9 เช่น somchai"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </span>
        </label>

        <label className="grid gap-1.5">
          <span className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-600">
            รหัสผ่าน
            <span className="text-[9px] font-normal text-slate-400">
              ค่าเริ่มต้น 123456 · ใช้ได้ทุก Role
            </span>
          </span>
          <span className="relative">
            <FiLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoComplete="new-password"
              className={`${inputClass} pr-10`}
              minLength={6}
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

        {/* <div className="grid gap-1.5">
          <span className="text-[11px] font-medium text-slate-600">Role</span>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {(["admin", "manager", "user"] as Role[]).map((item) => (
              <button
                key={item}
                className={`rounded-lg border px-2 py-2 text-left transition ${
                  role === item
                    ? "border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/30"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
                type="button"
                onClick={() => setRole(item)}
              >
                <span className="block text-[10px] font-semibold text-slate-700">
                  {roleLabels[item]}
                </span>
                <span className="mt-0.5 block text-[8px] uppercase tracking-wide text-slate-400">
                  {item}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[9px] leading-4 text-slate-400">{roleDescriptions[role]}</p>
        </div> */}

        {/* {role === "user" && (
          <div className="grid gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="text-[10px] font-semibold text-slate-600">
              โซนที่ต้องการเข้าถึง (Admin แก้ไขภายหลังได้)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {zones.map((zone) => {
                const checked = selectedZones.includes(zone.key);
                return (
                  <button
                    key={zone.key}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                      checked
                        ? "border-blue-400 bg-white text-slate-800"
                        : "border-slate-200 bg-white/60 text-slate-500 hover:border-slate-300"
                    }`}
                    type="button"
                    onClick={() => toggleZone(zone.key)}
                  >
                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                        checked
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 bg-white text-transparent"
                      }`}
                    >
                      <FiCheck className="h-3 w-3" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[10px] font-medium">{zone.label}</span>
                      <span className="block truncate text-[8px] text-slate-400">{zone.detail}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )} */}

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
          สมัครสมาชิกและเข้าสู่ระบบ
        </button>
      </form>
    </AuthShell>
  );
}
