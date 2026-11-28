"use client";

import type { ReactNode } from "react";
import { FiCamera, FiShield, FiUsers, FiVideo, FiClock, FiMapPin } from "react-icons/fi";

const highlights = [
  { icon: FiVideo, title: "ดูภาพย้อนหลัง", detail: "ค้นหาและเล่นภาพย้อนหลังได้ทุก Role" },
  { icon: FiUsers, title: "จัดการสิทธิ์ตามโซน", detail: "ผู้ดูแลระบบกำหนดโซนที่แต่ละบัญชีเข้าถึงได้" },
  { icon: FiShield, title: "รับเรื่องแจ้งซ่อม", detail: "ผู้ใช้งานแจ้งซ่อม และ Admin ติดตามงานได้ทันที" },
];

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="dashboard-theme grid min-h-screen bg-slate-50 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,0.45),transparent_55%),radial-gradient(circle_at_80%_75%,rgba(14,116,144,0.45),transparent_50%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative z-[1] flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur">
            <FiCamera className="h-6 w-6" />
          </span>
          <span className="flex flex-col">
            <strong className="text-xl tracking-tight">
              cctv<span className="text-blue-400">central</span>
            </strong>
            <small className="mt-0.5 text-[9px] font-bold tracking-[1.65px] text-slate-400">
              BACKOFFICE
            </small>
          </span>
        </div>

        <div className="relative z-[1] mt-auto mb-auto max-w-[460px] pt-16">
          <p className="text-[11px] font-semibold tracking-[2px] text-blue-300">
            CCTV MANAGEMENT PLATFORM
          </p>
          <h2 className="mt-4 text-[34px] font-bold leading-tight tracking-tight">
            ศูนย์ควบคุมกล้องวงจรปิด
            <br />
            ที่จัดการได้ครบในที่เดียว
          </h2>
          <p className="mt-4 text-[12px] leading-6 text-slate-300">
            ติดตามสถานะกล้อง รับเรื่องแจ้งซ่อมจากผู้ใช้งาน กำหนดสิทธิ์การเข้าถึงรายโซน
            และดูภาพย้อนหลังได้ทุก Role
          </p>

          <div className="mt-8 grid gap-3">
            {highlights.map(({ icon: Icon, title: itemTitle, detail }) => (
              <div
                key={itemTitle}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-500/20 text-blue-300">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <strong className="block text-[11px] text-white">{itemTitle}</strong>
                  <small className="mt-1 block text-[10px] leading-5 text-slate-400">
                    {detail}
                  </small>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-[1] flex items-center gap-4 text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <FiClock className="h-3.5 w-3.5" /> ทำงานตลอด 24 ชั่วโมง
          </span>
          <span className="flex items-center gap-1.5">
            <FiMapPin className="h-3.5 w-3.5" /> ครอบคลุม 4 พื้นที่
          </span>
        </div>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <FiCamera className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <strong className="text-lg tracking-tight text-slate-900">
                cctv<span className="text-blue-600">central</span>
              </strong>
              <small className="text-[8px] font-bold tracking-[1.65px] text-slate-500">
                BACKOFFICE
              </small>
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="m-0 text-[22px] font-bold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-1.5 text-[11px] leading-5 text-slate-500">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>

          <div className="mt-5 text-center text-[11px] text-slate-500">{footer}</div>
        </div>
      </main>
    </div>
  );
}
