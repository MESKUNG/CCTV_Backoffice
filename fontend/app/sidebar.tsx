"use client";

import { useRouter } from "next/navigation";
import {
  FiAlertTriangle,
  FiCamera,
  FiFileText,
  FiGrid,
  FiLogOut,
  FiMap,
  FiSettings,
  FiTool,
  FiUsers,
  FiVideo,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { useAuth } from "./lib/auth-context";
import { initials, roleLabels } from "./lib/store";

export type MenuKey =
  | "ภาพรวม"
  | "กล้องทั้งหมด"
  | "แผนที่"
  | "ภาพย้อนหลัง"
  | "เหตุการณ์"
  | "แจ้งซ่อม"
  | "รายงานทั้งหมด"
  | "ผู้ใช้งาน"
  | "ตั้งค่าระบบ";

const navigation: {
  label: MenuKey;
  icon: IconType;
  adminOnly?: boolean;
  managerOnly?: boolean;
  section: "main" | "settings";
}[] = [
  { label: "ภาพรวม", icon: FiGrid, section: "main" },
  { label: "กล้องทั้งหมด", icon: FiCamera, section: "main" },
  { label: "แผนที่", icon: FiMap, section: "main" },
  { label: "ภาพย้อนหลัง", icon: FiVideo, section: "main" },
  { label: "เหตุการณ์", icon: FiAlertTriangle, section: "main" },
  { label: "แจ้งซ่อม", icon: FiTool, section: "main" },
  { label: "รายงานทั้งหมด", icon: FiFileText, managerOnly: true, section: "main" },
  { label: "ผู้ใช้งาน", icon: FiUsers, adminOnly: true, section: "main" },
  { label: "ตั้งค่าระบบ", icon: FiSettings, section: "settings" },
];

export default function Sidebar({
  activeNav,
  onSelect,
}: {
  activeNav: MenuKey;
  onSelect: (menu: MenuKey) => void;
}) {
  const router = useRouter();
  const { currentUser, isAdmin, isManager, repairs, logout } = useAuth();

  const visibleNavigation = navigation.filter(
    (item) => (!item.adminOnly || isAdmin) && (!item.managerOnly || isManager),
  );
  const mainNavigation = visibleNavigation.filter((item) => item.section === "main");
  const settingsNavigation = visibleNavigation.filter((item) => item.section === "settings");

  const pendingRepairs = repairs.filter((repair) => {
    if (repair.status !== "pending") return false;
    return isAdmin || currentUser?.role === "manager" ? true : repair.reporterId === currentUser?.id;
  }).length;

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <>
      <aside className="dashboard-sidebar fixed inset-y-0 left-0 z-10 hidden w-[248px] flex-col border-r border-slate-200 bg-white px-4 py-[26px] text-slate-600 md:flex">
        <a
          className="flex items-center gap-3 px-2 text-inherit no-underline"
          href="#"
          aria-label="CCTV Central หน้าหลัก"
          onClick={(event) => {
            event.preventDefault();
            onSelect("ภาพรวม");
          }}
        >
          <span className="dashboard-brand-mark grid h-[37px] w-[37px] place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <FiCamera className="h-5 w-5" />
          </span>
          <span className="flex flex-col">
            <strong className="text-base tracking-tight text-slate-900">
              cctv<span className="text-blue-600">central</span>
            </strong>
            <small className="mt-0.5 text-[9px] font-bold tracking-[1.65px] text-slate-500">
              BACKOFFICE
            </small>
          </span>
        </a>

        <button
          className="mt-9 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left"
          type="button"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
            N
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <strong className="truncate text-xs font-semibold text-slate-800">
              สำนักงานใหญ่
            </strong>
            <small className="text-[10px] text-slate-500">องค์กรของคุณ</small>
          </span>
          <span aria-hidden="true" className="text-xs text-slate-500">⌄</span>
        </button>

        <p className="mb-2 ml-2 mt-8 text-[10px] font-bold tracking-[.9px] text-slate-500">
          เมนูหลัก
        </p>
        <nav className="grid gap-1" aria-label="เมนูหลัก">
          {mainNavigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                activeNav === label
                  ? "dashboard-nav-active bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
              onClick={() => onSelect(label)}
              type="button"
              aria-current={activeNav === label ? "page" : undefined}
            >
              <Icon className="h-5 w-5" />
              <span className="flex-1 font-medium">{label}</span>
              {label === "แจ้งซ่อม" && pendingRepairs > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-md bg-rose-50 px-1 text-[10px] font-bold text-rose-600">
                  {pendingRepairs}
                </span>
              )}
              {label === "รายงานทั้งหมด" && pendingRepairs > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-md bg-rose-50 px-1 text-[10px] font-bold text-rose-600">
                  {pendingRepairs}
                </span>
              )}
              {label === "เหตุการณ์" && (
                <span className="grid h-5 w-5 place-items-center rounded-md bg-rose-50 text-[10px] font-bold text-rose-600">
                  3
                </span>
              )}
            </button>
          ))}
        </nav>

        {settingsNavigation.length > 0 && (
          <>
            <p className="mb-2 ml-2 mt-7 text-[10px] font-bold tracking-[.9px] text-slate-500">
              ตั้งค่า
            </p>
            {settingsNavigation.map(({ label, icon: Icon }) => (
              <button
                key={label}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                  activeNav === label
                    ? "dashboard-nav-active bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                onClick={() => onSelect(label)}
                type="button"
                aria-current={activeNav === label ? "page" : undefined}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            ))}
          </>
        )}

        <div className="mt-auto">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <strong className="text-[11px] text-slate-800">
              ต้องการความช่วยเหลือ?
            </strong>
            <p className="mb-3 mt-1.5 text-[10px] text-slate-500">
              ทีมสนับสนุนพร้อมช่วยเหลือคุณ
            </p>
            <button
              className="text-[10px] font-semibold text-blue-600"
              type="button"
            >
              ติดต่อทีมสนับสนุน ↗
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2.5 border-t border-slate-200 px-1 pt-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
              {currentUser ? initials(currentUser.name) : "?"}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <strong className="truncate text-xs font-semibold text-slate-800">
                {currentUser?.name ?? "ผู้ใช้งาน"}
              </strong>
              <small className="text-[10px] text-slate-500">
                {currentUser ? roleLabels[currentUser.role] : "-"}
              </small>
            </span>
            <button
              aria-label="ออกจากระบบ"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
              title="ออกจากระบบ"
              type="button"
              onClick={handleLogout}
            >
              <FiLogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <nav
        className="dashboard-mobile-nav fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto border-t border-slate-200 bg-white px-1 py-2 md:hidden"
        aria-label="เมนูหลัก"
      >
        {visibleNavigation.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(label)}
            aria-current={activeNav === label ? "page" : undefined}
            className={`flex min-w-[68px] flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1 text-[9px] ${
              activeNav === label ? "text-blue-600" : "text-slate-500"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
