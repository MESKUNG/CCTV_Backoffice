"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiActivity,
  FiAlertTriangle,
  FiBell,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiChevronRight,
  FiClock,
  FiDownload,
  FiEdit2,
  FiFileText,
  FiLogOut,
  FiMapPin,
  FiPlay,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiSearch,
  FiShield,
  FiTool,
  FiTrash2,
  FiUserPlus,
  FiUsers,
  FiVideo,
  FiWifi,
  FiX,
} from "react-icons/fi";
import Sidebar, { type MenuKey } from "./sidebar";
import { useAuth } from "./lib/auth-context";
import {
  DEFAULT_PASSWORD,
  formatDateTime,
  initials,
  repairStatusClass,
  repairStatusLabels,
  roleBadgeClass,
  roleLabels,
  zoneLabel,
  zones,
  type Camera,
  type CameraStatus,
  type CameraTone,
  type RepairStatus,
  type Role,
  type User,
  type ZoneKey,
} from "./lib/store";

type EventItem = {
  title: string;
  camera: string;
  time: string;
  type: "warning" | "success" | "danger";
};

const events: EventItem[] = [
  { title: "ตรวจพบการเคลื่อนไหว", camera: "CAM-002 · ลานจอดรถโซน B", time: "14:32:08", type: "warning" },
  { title: "กล้องกลับมาออนไลน์", camera: "CAM-004 · ทางเดินอาคาร C", time: "14:18:42", type: "success" },
  { title: "ตรวจพบการเคลื่อนไหว", camera: "CAM-001 · ประตูทางเข้าหลัก", time: "13:56:11", type: "warning" },
  { title: "กล้องออฟไลน์", camera: "CAM-003 · โถงต้อนรับ", time: "13:40:05", type: "danger" },
];

const cardClass = "dashboard-card rounded-2xl border border-slate-200/80 bg-white shadow-sm";
const fieldClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-[11px] text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15";
const labelClass = "grid gap-1.5 text-[10px] font-medium text-slate-600";

const previewTones: Record<string, string> = {
  amber: "from-stone-500 via-stone-600 to-slate-700",
  blue: "from-slate-400 via-slate-500 to-slate-700",
  green: "from-lime-200 via-stone-400 to-emerald-800",
  purple: "from-zinc-400 via-zinc-500 to-slate-700",
  rose: "from-orange-200 via-stone-500 to-stone-800",
  slate: "from-slate-300 via-slate-400 to-slate-600",
};

const toneOptions: { value: CameraTone; label: string }[] = [
  { value: "amber", label: "โทนส้ม" },
  { value: "blue", label: "โทนฟ้า" },
  { value: "green", label: "โทนเขียว" },
  { value: "purple", label: "โทนม่วง" },
  { value: "rose", label: "โทนชมพู" },
  { value: "slate", label: "โทนเทา" },
];

function PageTitle({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="mb-2 flex items-center gap-2 text-[10px] text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10" />
          วันพฤหัสบดีที่ 19 พฤศจิกายน 2569
        </p>
        <h1 className="m-0 text-[23px] font-bold tracking-tight text-slate-900 md:text-[25px]">
          {title}
        </h1>
        <p className="mt-1.5 text-[10px] text-slate-500 md:text-[11px]">{description}</p>
      </div>
      {children}
    </section>
  );
}

function CameraPreview({ camera, large = false }: { camera: Camera; large?: boolean }) {
  const offline = camera.status === "offline";
  return (
    <div
      className={`group relative isolate overflow-hidden bg-gradient-to-br ${large ? "h-56 sm:h-64" : "h-36 sm:h-40"} ${previewTones[camera.tone]}`}
    >
      {offline ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-200 text-[10px] text-slate-500">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-300">
            <FiWifi className="h-5 w-5" />
          </span>
          ไม่สามารถเชื่อมต่อกล้องได้
        </div>
      ) : (
        <>
          <div className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-white/25 to-transparent" />
          <div className="absolute bottom-[29%] left-[5%] h-[56%] w-[42%] -skew-y-2 border border-white/20 bg-gradient-to-r from-slate-600/90 via-stone-400/80 to-slate-600/90" />
          <div className="absolute right-[5%] bottom-[29%] h-[68%] w-[33%] border border-white/20 bg-gradient-to-r from-slate-600/90 via-stone-300/80 to-slate-600/90" />
          <div className="absolute inset-x-[-10%] bottom-[13%] z-[2] h-[28%] skew-y-[-3deg] bg-gradient-to-b from-stone-500 to-slate-700" />
          <div className="absolute bottom-[-18%] right-[29%] z-[3] h-[48%] w-[42%] rounded-[50%_50%_0_0] border-t-2 border-amber-100/60 bg-slate-600/90" />
          <span className="absolute left-2 top-2 z-[5] flex items-center gap-1 rounded bg-slate-950/60 px-1.5 py-1 text-[8px] font-semibold tracking-wide text-white">
            <span className="h-1 w-1 rounded-full bg-rose-500" /> LIVE&nbsp; 1080p
          </span>
          <span className="absolute right-2 top-2 z-[5] rounded bg-slate-950/60 px-1.5 py-1 text-[8px] font-medium tabular-nums text-white">
            14:32:08
          </span>
          <span className="absolute left-1/2 top-1/2 z-[5] grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/50 bg-slate-900/40 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <FiPlay className="h-4 w-4" />
          </span>
        </>
      )}
    </div>
  );
}

function CameraCard({
  camera,
  onEdit,
  large = false,
}: {
  camera: Camera;
  onEdit?: (camera: Camera) => void;
  large?: boolean;
}) {
  return (
    <article className={`${cardClass} group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5`}>
      <CameraPreview camera={camera} large={large} />
      <div className={large ? "p-4" : "p-3"}>
        <div className="flex items-center justify-between gap-2">
          <h3 className={`m-0 truncate font-semibold text-slate-800 ${large ? "text-[13px]" : "text-[10px] text-slate-700"}`}>
            {camera.name}
          </h3>
          <span className={`flex shrink-0 items-center gap-1 ${large ? "text-[10px]" : "text-[8px]"} ${camera.status === "online" ? "text-emerald-600" : "text-rose-500"}`}>
            <span className={`rounded-full ${large ? "h-2 w-2" : "h-1.5 w-1.5"} ${camera.status === "online" ? "bg-emerald-500" : "bg-rose-500"}`} />
            {camera.status === "online" ? "ออนไลน์" : "ออฟไลน์"}
          </span>
        </div>
        <div className={`flex items-center justify-between gap-2 ${large ? "mt-2.5" : "mt-1.5"}`}>
          <p className={`m-0 truncate text-slate-400 ${large ? "text-[10px]" : "text-[8px]"}`}>
            {camera.id} <span className="px-0.5 text-slate-300">·</span> {camera.location}
          </p>
          {onEdit && (
            <button
              aria-label={`แก้ไขกล้อง ${camera.id}`}
              className={`flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white font-medium text-slate-600 transition hover:border-blue-300 hover:text-blue-600 ${large ? "px-2.5 py-1.5 text-[10px]" : "px-1.5 py-1 text-[8px]"}`}
              type="button"
              onClick={() => onEdit(camera)}
            >
              <FiEdit2 className={large ? "h-3.5 w-3.5" : "h-3 w-3"} /> แก้ไข
            </button>
          )}
        </div>
        <div className={`flex items-center gap-2 ${large ? "mt-3" : "mt-1.5"}`}>
          <span className={`inline-flex rounded bg-slate-100 text-slate-500 ${large ? "px-2 py-1 text-[9px]" : "px-1.5 py-0.5 text-[8px]"}`}>
            {zoneLabel(camera.zone)}
          </span>
        </div>
      </div>
    </article>
  );
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  color,
  badge,
}: {
  title: string;
  value: string;
  detail: React.ReactNode;
  icon: typeof FiCamera;
  color: string;
  badge: string;
}) {
  return (
    <article className={`${cardClass} min-h-[135px] p-3.5 md:p-4`}>
      <div className="flex items-center justify-between">
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${color}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="rounded bg-slate-100 px-1.5 py-1 text-[9px] text-slate-500">
          {badge}
        </span>
      </div>
      <p className="mb-1 mt-3 text-[10px] text-slate-500">{title}</p>
      <div className="text-[23px] font-bold leading-tight tracking-tight text-slate-800">
        {value}
      </div>
      <div className="mt-2 text-[9px] text-slate-400">{detail}</div>
    </article>
  );
}

function EventList({ items }: { items: EventItem[] }) {
  return (
    <div>
      {items.map((event) => (
        <div
          className="flex min-h-[45px] items-center gap-2.5 border-b border-slate-100 last:border-0"
          key={`${event.time}-${event.title}`}
        >
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${event.type === "warning" ? "bg-amber-50 text-amber-600" : event.type === "success" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}>
            {event.type === "warning" ? <FiAlertTriangle className="h-4 w-4" /> : event.type === "success" ? <FiWifi className="h-4 w-4" /> : <FiCamera className="h-4 w-4" />}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <strong className="truncate text-[9px] font-semibold text-slate-600">
              {event.title}
            </strong>
            <small className="truncate text-[8px] text-slate-400">
              {event.camera}
            </small>
          </span>
          <time className="shrink-0 text-[8px] tabular-nums text-slate-500">
            {event.time}
          </time>
        </div>
      ))}
    </div>
  );
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-sm font-bold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-1 text-[10px] text-slate-500">{subtitle}</p>}
          </div>
          <button
            aria-label="ปิดหน้าต่าง"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            type="button"
            onClick={onClose}
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function Overview({
  search,
  onSelect,
}: {
  search: string;
  onSelect: (menu: MenuKey) => void;
}) {
  const { cameras, repairs, canAccessZone, currentUser } = useAuth();
  const [filter, setFilter] = useState("ทั้งหมด");

  const visibleCameras = useMemo(
    () => cameras.filter((camera) => canAccessZone(camera.zone)),
    [cameras, canAccessZone],
  );
  const pendingRepairs = repairs.filter((repair) => {
    if (repair.status === "done") return false;
    return currentUser?.role === "user" ? repair.reporterId === currentUser.id : true;
  });

  const filteredCameras = useMemo(() => {
    const query = search.trim().toLowerCase();
    return visibleCameras.filter((camera) => {
      const matchesFilter =
        filter === "ทั้งหมด" ||
        (filter === "ออนไลน์" ? camera.status === "online" : camera.status === "offline");
      const matchesSearch = `${camera.name} ${camera.id} ${camera.location} ${zoneLabel(camera.zone)}`
        .toLowerCase()
        .includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, visibleCameras]);

  const onlineCount = visibleCameras.filter((camera) => camera.status === "online").length;
  const offlineCount = visibleCameras.length - onlineCount;
  const filteredEvents = events.filter((event) =>
    `${event.title} ${event.camera}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <PageTitle
        title="ภาพรวมระบบ"
        description="ติดตามสถานะกล้องวงจรปิดและเหตุการณ์สำคัญของคุณ"
      >
        <button className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[9px] text-slate-600 hover:border-blue-300 md:gap-2 md:px-3 md:text-[10px]" type="button">
          <FiClock className="h-4 w-4" /> วันนี้ <FiChevronDown className="h-3.5 w-3.5" />
        </button>
      </PageTitle>

      <section className="mt-5 grid grid-cols-2 gap-2.5 lg:mt-6 lg:grid-cols-4 lg:gap-4" aria-label="สถิติระบบ">
        <StatCard title="กล้องที่เข้าถึงได้" value={`${visibleCameras.length} ตัว`} detail={`${zoneLabel("A")} - ${zoneLabel("D")}`} icon={FiCamera} color="bg-blue-50 text-blue-600" badge={currentUser?.role === "user" ? "ตามสิทธิ์" : "ทั้งหมด"} />
        <StatCard title="ออนไลน์" value={`${onlineCount} / ${visibleCameras.length}`} detail={<><strong className="font-semibold text-emerald-600">{visibleCameras.length ? ((onlineCount / visibleCameras.length) * 100).toFixed(1) : "0"}%</strong> พร้อมใช้งาน</>} icon={FiWifi} color="bg-emerald-50 text-emerald-600" badge="อัปเดตล่าสุด" />
        <StatCard title="ออฟไลน์" value={`${offlineCount} ตัว`} detail="กล้องที่ขาดการเชื่อมต่อ" icon={FiAlertTriangle} color="bg-rose-50 text-rose-500" badge="ต้องตรวจสอบ" />
        <StatCard title="งานแจ้งซ่อม" value={`${pendingRepairs.length} รายการ`} detail={<><strong className="font-semibold text-blue-600">{pendingRepairs.filter((repair) => repair.status === "pending").length} รายการ</strong> รอรับเรื่อง</>} icon={FiTool} color="bg-violet-50 text-violet-600" badge="งานซ่อม" />
      </section>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="m-0 text-sm font-bold text-slate-800">กล้องวงจรปิด</h2>
              <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">{visibleCameras.length}</span>
            </div>
            <p className="mt-1 text-[10px] text-slate-500">ภาพตัวอย่างกล้องล่าสุดตามสิทธิ์การเข้าถึงของคุณ</p>
          </div>
          <button className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 hover:text-blue-800" type="button" onClick={() => onSelect("กล้องทั้งหมด")}>
            ดูกล้องทั้งหมด <FiChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mb-3 mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" role="group" aria-label="กรองสถานะกล้อง">
            {["ทั้งหมด", "ออนไลน์", "ออฟไลน์"].map((item) => (
              <button key={item} type="button" className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[9px] md:px-2.5 md:text-[10px] ${filter === item ? "bg-blue-50 font-semibold text-blue-600" : "text-slate-500 hover:bg-slate-100"}`} onClick={() => setFilter(item)}>
                {item}<span className={`rounded px-1 py-0.5 text-[9px] ${filter === item ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"}`}>{item === "ทั้งหมด" ? visibleCameras.length : item === "ออนไลน์" ? onlineCount : offlineCount}</span>
              </button>
            ))}
          </div>
          <span className="hidden text-[9px] text-slate-400 sm:inline">แสดงตัวอย่าง {filteredCameras.length} จาก {visibleCameras.length} รายการ</span>
        </div>
        {filteredCameras.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3.5">
            {filteredCameras.map((camera) => <CameraCard key={camera.id} camera={camera} />)}
          </div>
        ) : (
          <div className={`${cardClass} border-dashed py-12 text-center text-[11px] text-slate-500`}>ไม่พบกล้องในโซนที่คุณมีสิทธิ์เข้าถึง</div>
        )}
      </section>

      <section className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-[1.08fr_1fr]">
        <article className={`${cardClass} min-w-0 p-4`}>
          <div className="flex items-center justify-between">
            <div><h2 className="m-0 text-xs font-bold text-slate-800">เหตุการณ์ล่าสุด</h2><p className="mt-1 text-[9px] text-slate-500">กิจกรรมที่เกิดขึ้นในระบบ</p></div>
            <button className="flex items-center gap-1 text-[9px] font-semibold text-blue-600" type="button" onClick={() => onSelect("เหตุการณ์")}>ดูทั้งหมด <FiChevronRight className="h-4 w-4" /></button>
          </div>
          <EventList items={filteredEvents.length ? filteredEvents : events} />
        </article>
        <article className={`${cardClass} min-w-0 p-4`}>
          <div><h2 className="m-0 text-xs font-bold text-slate-800">สถานะการทำงาน</h2><p className="mt-1 text-[9px] text-slate-500">ความพร้อมใช้งานใน 7 วันที่ผ่านมา</p></div>
          <div className="mt-3 flex items-center gap-2.5"><strong className="text-[21px] font-bold tracking-tight text-slate-800">99.2%</strong><span className="flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-1 text-[8px] text-emerald-700"><span className="h-1 w-1 rounded-full bg-emerald-500" /> ปกติ</span></div>
          <div className="mt-4 grid h-[90px] grid-cols-7 items-end gap-2" aria-label="กราฟความพร้อมใช้งาน 7 วัน">
            {[72, 81, 77, 89, 84, 92, 96].map((height, index) => <div key={index} className="rounded-t bg-blue-500/80" style={{ height: `${height}%` }} />)}
          </div>
          <div className="mt-2 flex justify-between text-[8px] text-slate-400"><span>13 พ.ย.</span><span>15 พ.ย.</span><span>17 พ.ย.</span><span>19 พ.ย.</span></div>
          <div className="mt-3.5 flex justify-between border-t border-slate-100 pt-2.5 text-[8px] text-slate-400"><span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-blue-600" /> เวลาทำงานของระบบ</span><span>เป้าหมาย <strong className="font-semibold text-slate-600">≥ 98%</strong></span></div>
        </article>
      </section>
    </>
  );
}

type CameraFormState = {
  id?: string;
  name: string;
  zone: ZoneKey;
  location: string;
  status: CameraStatus;
  tone: CameraTone;
};

function CamerasPage({ search }: { search: string }) {
  const { cameras, isAdmin, canAccessZone, addCamera, updateCamera, deleteCamera } = useAuth();
  const [filter, setFilter] = useState("ทั้งหมด");
  const [form, setForm] = useState<CameraFormState | null>(null);
  const [error, setError] = useState("");

  const visibleCameras = cameras.filter((camera) => canAccessZone(camera.zone));
  const filtered = visibleCameras.filter((camera) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = `${camera.name} ${camera.id} ${camera.location} ${zoneLabel(camera.zone)}`
      .toLowerCase()
      .includes(query);
    const matchesFilter = filter === "ทั้งหมด" || (filter === "ออนไลน์" ? camera.status === "online" : camera.status === "offline");
    return matchesSearch && matchesFilter;
  });
  const onlineCount = visibleCameras.filter((camera) => camera.status === "online").length;

  function openNew() {
    setError("");
    setForm({ name: "", zone: "A", location: "อาคาร A · ชั้น 1", status: "online", tone: "blue" });
  }

  function openEdit(camera: Camera) {
    setError("");
    setForm({ ...camera });
  }

  function submitForm(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    const result = form.id ? updateCamera(form.id, form) : addCamera(form);
    if (!result.ok) {
      setError(result.error ?? "บันทึกไม่สำเร็จ");
      return;
    }
    setForm(null);
    setError("");
  }

  function handleDelete() {
    if (!form?.id) return;
    if (!window.confirm(`ต้องการลบกล้อง ${form.id} ใช่หรือไม่?`)) return;
    deleteCamera(form.id);
    setForm(null);
  }

  return (
    <>
      <PageTitle title="กล้องทั้งหมด" description="ตรวจสอบสถานะและตำแหน่งกล้องวงจรปิดในระบบ">
        {isAdmin && (
          <button
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[10px] font-semibold text-white transition hover:bg-blue-700"
            type="button"
            onClick={openNew}
          >
            <FiPlus className="h-4 w-4" /> เพิ่มกล้อง
          </button>
        )}
      </PageTitle>
      <section className="mt-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-800">รายการกล้อง</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              {filtered.length} รายการจากกล้องทั้งหมด {visibleCameras.length} ตัว
              {isAdmin ? " · Admin เพิ่ม/แก้ไขกล้องได้จากปุ่มบนการ์ด" : " · แสดงเฉพาะโซนที่คุณมีสิทธิ์"}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[10px]">
              <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                <FiCamera className="h-3 w-3" /> ทั้งหมด {visibleCameras.length}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> ออนไลน์ {onlineCount}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-rose-600">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> ออฟไลน์ {visibleCameras.length - onlineCount}
              </span>
            </div>
          </div>
          <div className="flex gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200">
            {["ทั้งหมด", "ออนไลน์", "ออฟไลน์"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`rounded-md px-3 py-2 text-[10px] transition ${filter === item ? "bg-blue-600 font-semibold text-white" : "text-slate-500 hover:bg-slate-100"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        {filtered.length ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((camera) => (
              <CameraCard key={camera.id} camera={camera} large onEdit={isAdmin ? openEdit : undefined} />
            ))}
          </div>
        ) : (
          <div className={`${cardClass} border-dashed py-16 text-center text-[11px] text-slate-500`}>ไม่พบกล้องที่ตรงกับการค้นหา</div>
        )}
      </section>

      {form && (
        <Modal
          title={form.id ? `แก้ไขกล้อง ${form.id}` : "เพิ่มกล้องใหม่"}
          subtitle="ข้อมูลจะถูกบันทึกไว้ใน localStorage ของเบราว์เซอร์"
          onClose={() => setForm(null)}
        >
          <form className="grid gap-3" onSubmit={submitForm}>
            <label className={labelClass}>
              ชื่อกล้อง
              <input className={fieldClass} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={labelClass}>
                โซน
                <select className={fieldClass} value={form.zone} onChange={(event) => setForm({ ...form, zone: event.target.value as ZoneKey })}>
                  {zones.map((zone) => <option key={zone.key} value={zone.key}>{zone.label}</option>)}
                </select>
              </label>
              <label className={labelClass}>
                สถานะ
                <select className={fieldClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as CameraStatus })}>
                  <option value="online">ออนไลน์</option>
                  <option value="offline">ออฟไลน์</option>
                </select>
              </label>
            </div>
            <label className={labelClass}>
              ตำแหน่งติดตั้ง
              <input className={fieldClass} required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
            </label>
            <label className={labelClass}>
              โทนภาพตัวอย่าง
              <select className={fieldClass} value={form.tone} onChange={(event) => setForm({ ...form, tone: event.target.value as CameraTone })}>
                {toneOptions.map((tone) => <option key={tone.value} value={tone.value}>{tone.label}</option>)}
              </select>
            </label>
            {error && <p className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[10px] text-rose-600">{error}</p>}
            <div className="mt-1 flex items-center gap-2">
              <button className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-[11px] font-semibold text-white transition hover:bg-blue-700" type="submit">
                <FiSave className="h-4 w-4" /> บันทึก
              </button>
              {form.id && (
                <button className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50" type="button" onClick={handleDelete}>
                  <FiTrash2 className="h-4 w-4" /> ลบ
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function MapPage() {
  const { cameras, canAccessZone } = useAuth();
  const visibleCameras = cameras.filter((camera) => canAccessZone(camera.zone));
  const positions = ["left-[16%] top-[24%]", "right-[16%] top-[20%]", "left-[22%] bottom-[15%]", "right-[20%] bottom-[14%]"];

  const areas = zones.map((zone, index) => {
    const zoneCameras = visibleCameras.filter((camera) => camera.zone === zone.key);
    return {
      ...zone,
      count: zoneCameras.length,
      online: zoneCameras.filter((camera) => camera.status === "online").length,
      position: positions[index],
    };
  });

  return (
    <>
      <PageTitle title="แผนที่พื้นที่" description="ตำแหน่งกล้องและสถานะการเชื่อมต่อแยกตามโซนที่คุณเข้าถึง" />
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <article className={`${cardClass} relative min-h-[390px] overflow-hidden bg-slate-100 p-5`}>
          <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
          <div className="relative z-[1] flex items-center justify-between">
            <div><h2 className="text-sm font-bold text-slate-800">แผนผังพื้นที่ติดตั้ง</h2><p className="mt-1 text-[10px] text-slate-500">สำนักงานใหญ่ · 4 พื้นที่</p></div>
            <span className="rounded-lg bg-white px-3 py-2 text-[10px] text-slate-600 shadow-sm"><FiMapPin className="mr-1 inline h-3.5 w-3.5" /> แผนผังอาคาร</span>
          </div>
          <div className="absolute left-[18%] right-[18%] top-[35%] bottom-[34%] rounded-[35%] border-2 border-dashed border-slate-300" />
          {areas.map((area) => (
            <div key={area.key} className={`absolute ${area.position} z-[2] min-w-[112px] rounded-xl border border-slate-200 bg-white p-3 shadow-md`}>
              <div className="flex items-center gap-2"><FiMapPin className="h-4 w-4 text-blue-600" /><strong className="text-[10px] text-slate-700">{area.label}</strong></div>
              <p className="mt-1 text-[9px] text-slate-400">{area.detail}</p>
              <p className="mt-2 text-[9px] text-slate-600">{area.count} กล้อง <span className="text-emerald-600">· {area.online} ออนไลน์</span></p>
            </div>
          ))}
        </article>
        <article className={`${cardClass} p-4`}>
          <h2 className="text-sm font-bold text-slate-800">สรุปตามพื้นที่</h2>
          <p className="mt-1 text-[10px] text-slate-500">สถานะกล้องตามสิทธิ์การเข้าถึงของคุณ</p>
          <div className="mt-3 divide-y divide-slate-100">
            {areas.map((area) => <div key={area.key} className="flex items-center justify-between py-3"><div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600"><FiMapPin className="h-4 w-4" /></span><span><strong className="block text-[10px] text-slate-700">{area.label}</strong><small className="text-[9px] text-slate-400">{area.detail}</small></span></div><span className="text-right"><strong className="block text-[10px] text-slate-700">{area.count} กล้อง</strong><small className="text-[9px] text-emerald-600">{area.online} ออนไลน์</small></span></div>)}
          </div>
          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-[9px] leading-5 text-slate-500">ผู้ใช้งานจะเห็นเฉพาะโซนที่ Admin กำหนดสิทธิ์ให้เท่านั้น</div>
        </article>
      </section>
    </>
  );
}

function secondsToClock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((part) => String(part).padStart(2, "0")).join(":");
}

function PlaybackPage({ search }: { search: string }) {
  const { cameras, canAccessZone } = useAuth();
  const visibleCameras = cameras.filter((camera) => canAccessZone(camera.zone));
  const filteredCameras = visibleCameras.filter((camera) =>
    `${camera.name} ${camera.id} ${camera.location} ${zoneLabel(camera.zone)}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const [selectedId, setSelectedId] = useState<string>("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [position, setPosition] = useState(14 * 3600 + 32 * 60 + 8);
  const [message, setMessage] = useState("");

  const activeCamera =
    visibleCameras.find((camera) => camera.id === selectedId) ?? visibleCameras[0] ?? null;

  const clips = [
    { time: "08:00:00", label: "ภาพรวมช่วงเช้า", duration: "15 นาที" },
    { time: "11:20:00", label: "เหตุการณ์การเคลื่อนไหว", duration: "4 นาที" },
    { time: "14:32:08", label: "กล้องตรวจพบการเคลื่อนไหว", duration: "8 นาที" },
    { time: "18:45:00", label: "ภาพรวมช่วงเย็น", duration: "20 นาที" },
  ];

  function seek(time: string) {
    const [h, m, s] = time.split(":").map(Number);
    setPosition(h * 3600 + m * 60 + s);
    setMessage("");
  }

  return (
    <>
      <PageTitle title="ภาพย้อนหลัง" description="ค้นหาและเล่นภาพย้อนหลังได้ทุก Role ตามโซนที่ได้รับสิทธิ์">
        <span className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[9px] font-medium text-emerald-700">
          <FiShield className="h-3.5 w-3.5" /> ทุก Role ดูภาพย้อนหลังได้
        </span>
      </PageTitle>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <article className={`${cardClass} overflow-hidden`}>
          <div className={`relative isolate flex min-h-[260px] items-center justify-center bg-gradient-to-br sm:min-h-[330px] ${activeCamera ? previewTones[activeCamera.tone] : "from-slate-300 to-slate-500"}`}>
            {activeCamera ? (
              <>
                <div className="absolute inset-0 bg-slate-950/20" />
                <div className="absolute left-3 top-3 z-[2] flex items-center gap-1.5 rounded bg-slate-950/70 px-2 py-1 text-[8px] font-semibold text-white">
                  <FiVideo className="h-3 w-3" /> PLAYBACK · {activeCamera.id}
                </div>
                <div className="absolute right-3 top-3 z-[2] rounded bg-slate-950/70 px-2 py-1 text-[8px] tabular-nums text-white">
                  {date || "-"} {secondsToClock(position)}
                </div>
                <div className="relative z-[1] text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-white/40 bg-slate-900/40 text-white backdrop-blur">
                    <FiPlay className="h-6 w-6" />
                  </span>
                  <p className="mt-3 text-[11px] font-semibold text-white">{activeCamera.name}</p>
                  <p className="mt-1 text-[9px] text-white/70">{activeCamera.location} · {zoneLabel(activeCamera.zone)}</p>
                </div>
                <div className="absolute inset-x-3 bottom-3 z-[2]">
                  <input
                    aria-label="เลือกเวลาภาพย้อนหลัง"
                    className="w-full cursor-pointer accent-blue-500"
                    max={86399}
                    min={0}
                    type="range"
                    value={position}
                    onChange={(event) => {
                      setPosition(Number(event.target.value));
                      setMessage("");
                    }}
                  />
                  <div className="flex justify-between text-[8px] tabular-nums text-white/80">
                    <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-[11px] text-white">ไม่พบกล้องในโซนที่คุณเข้าถึง</p>
            )}
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className={labelClass}>
              กล้อง
              <select
                className={fieldClass}
                value={activeCamera?.id ?? ""}
                onChange={(event) => setSelectedId(event.target.value)}
              >
                {filteredCameras.length === 0 && <option value="">ไม่มีกล้องในสิทธิ์ของคุณ</option>}
                {filteredCameras.map((camera) => (
                  <option key={camera.id} value={camera.id}>
                    {camera.id} · {camera.name} ({zoneLabel(camera.zone)})
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              วันที่
              <input className={fieldClass} max={date || undefined} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            </label>
            <button
              className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
              type="button"
              onClick={() => setMessage("เตรียมไฟล์วิดีโอสำหรับดาวน์โหลดแล้ว (ตัวอย่าง)")}
            >
              <FiDownload className="h-4 w-4" /> ดาวน์โหลด
            </button>
          </div>
          {message && <p className="border-t border-slate-100 px-4 py-2.5 text-[9px] text-blue-600">{message}</p>}
        </article>

        <article className={`${cardClass} p-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">คลิปในวันนี้</h2>
              <p className="mt-1 text-[10px] text-slate-500">เลือกช่วงเวลาที่ต้องการเล่นย้อนหลัง</p>
            </div>
            <span className="rounded bg-slate-100 px-1.5 py-1 text-[9px] text-slate-500">{clips.length} คลิป</span>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {clips.map((clip) => (
              <button
                key={clip.time}
                className="flex w-full items-center gap-2.5 py-3 text-left transition hover:bg-slate-50"
                type="button"
                onClick={() => seek(clip.time)}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <FiPlay className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-[10px] text-slate-700">{clip.label}</strong>
                  <small className="block text-[9px] text-slate-400">{clip.duration}</small>
                </span>
                <span className="shrink-0 font-mono text-[9px] tabular-nums text-slate-500">{clip.time}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-[9px] leading-5 text-slate-500">
            ภาพย้อนหลังเป็นข้อมูลตัวอย่างสำหรับสาธิต · สิทธิ์การเข้าถึงโซนยังคงถูกตรวจสอบตามบัญชีผู้ใช้
          </div>
        </article>
      </section>
    </>
  );
}

function EventsPage({ search }: { search: string }) {
  const [filter, setFilter] = useState("ทั้งหมด");
  const filtered = events.filter((event) => {
    const matchesQuery = `${event.title} ${event.camera} ${event.time}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesFilter = filter === "ทั้งหมด" || (filter === "ต้องตรวจสอบ" ? event.type !== "success" : event.type === "success");
    return matchesQuery && matchesFilter;
  });
  return (
    <>
      <PageTitle title="เหตุการณ์" description="ติดตามเหตุการณ์และการแจ้งเตือนล่าสุดจากกล้องทั้งหมด" />
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard title="เหตุการณ์วันนี้" value="18 รายการ" detail="เหตุการณ์ที่บันทึกในวันนี้" icon={FiActivity} color="bg-blue-50 text-blue-600" badge="วันนี้" />
        <StatCard title="ต้องตรวจสอบ" value="5 รายการ" detail="การเคลื่อนไหวหรือกล้องขัดข้อง" icon={FiAlertTriangle} color="bg-amber-50 text-amber-600" badge="รอดำเนินการ" />
        <StatCard title="ระบบ" value="13 รายการ" detail="สถานะและการเชื่อมต่ออุปกรณ์" icon={FiCheckCircle} color="bg-emerald-50 text-emerald-600" badge="อัปเดต" />
      </section>
      <section className={`${cardClass} mt-6 p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-sm font-bold text-slate-800">รายการล่าสุด</h2><p className="mt-1 text-[10px] text-slate-500">แสดง {filtered.length} จาก 4 เหตุการณ์ล่าสุดที่มีในข้อมูลตัวอย่าง</p></div>
          <div className="flex gap-1">{["ทั้งหมด", "ต้องตรวจสอบ", "ระบบ"].map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-md px-2.5 py-1.5 text-[10px] ${filter === item ? "bg-blue-50 font-semibold text-blue-600" : "text-slate-500 hover:bg-slate-100"}`}>{item}</button>)}</div>
        </div>
        <div className="mt-3"><EventList items={filtered} /></div>
        {filtered.length === 0 && <p className="py-8 text-center text-[11px] text-slate-500">ไม่พบเหตุการณ์ที่ตรงกับการค้นหา</p>}
      </section>
    </>
  );
}

function RepairsPage() {
  const { repairs, cameras, currentUser, isManager, canAccessZone, createRepair, updateRepair } = useAuth();
  const [filter, setFilter] = useState<"all" | RepairStatus>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [cameraId, setCameraId] = useState("");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedId, setExpandedId] = useState("");
  const [noteDraft, setNoteDraft] = useState("");

  const visibleCameras = cameras.filter((camera) => canAccessZone(camera.zone));
  const myRepairs = currentUser?.role === "user"
    ? repairs.filter((repair) => repair.reporterId === currentUser.id)
    : repairs;
  const filtered = myRepairs.filter((repair) => filter === "all" || repair.status === filter);

  const counts = {
    all: myRepairs.length,
    pending: myRepairs.filter((repair) => repair.status === "pending").length,
    in_progress: myRepairs.filter((repair) => repair.status === "in_progress").length,
    done: myRepairs.filter((repair) => repair.status === "done").length,
  };

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const result = createRepair({ cameraId, title, detail });
    if (!result.ok) {
      setError(result.error ?? "แจ้งซ่อมไม่สำเร็จ");
      return;
    }
    setSuccess("ส่งเรื่องแจ้งซ่อมเรียบร้อยแล้ว ผู้ดูแลระบบจะได้รับเรื่อง");
    setTitle("");
    setDetail("");
    setCameraId("");
    setFormOpen(false);
  }

  const filterButtons: { key: "all" | RepairStatus; label: string; count: number }[] = [
    { key: "all", label: "ทั้งหมด", count: counts.all },
    { key: "pending", label: "รอดำเนินการ", count: counts.pending },
    { key: "in_progress", label: "กำลังซ่อม", count: counts.in_progress },
    { key: "done", label: "เสร็จสิ้น", count: counts.done },
  ];

  return (
    <>
      <PageTitle title="แจ้งซ่อม" description={isManager ? "รับเรื่องแจ้งซ่อมจากผู้ใช้งานและติดตามสถานะงานซ่อม" : "แจ้งปัญหากล้องในโซนที่คุณได้รับสิทธิ์ และติดตามสถานะงานซ่อม"}>
        <button
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[10px] font-semibold text-white transition hover:bg-blue-700"
          type="button"
          onClick={() => {
            setFormOpen((value) => !value);
            setCameraId(visibleCameras[0]?.id ?? "");
            setError("");
            setSuccess("");
          }}
        >
          <FiPlus className="h-4 w-4" /> แจ้งซ่อมใหม่
        </button>
      </PageTitle>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="งานทั้งหมด" value={`${counts.all} รายการ`} detail={currentUser?.role === "user" ? "รายการที่คุณแจ้ง" : "รายการจากผู้ใช้งาน"} icon={FiTool} color="bg-blue-50 text-blue-600" badge="ทั้งหมด" />
        <StatCard title="รอดำเนินการ" value={`${counts.pending} รายการ`} detail="รอ Admin รับเรื่อง" icon={FiAlertTriangle} color="bg-rose-50 text-rose-500" badge="ใหม่" />
        <StatCard title="กำลังซ่อม" value={`${counts.in_progress} รายการ`} detail="ทีมช่างกำลังดำเนินการ" icon={FiActivity} color="bg-amber-50 text-amber-600" badge="ระหว่างซ่อม" />
        <StatCard title="เสร็จสิ้น" value={`${counts.done} รายการ`} detail="ปิดงานเรียบร้อยแล้ว" icon={FiCheckCircle} color="bg-emerald-50 text-emerald-600" badge="สำเร็จ" />
      </section>

      {success && (
        <p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-[10px] text-emerald-700">
          <FiCheckCircle className="h-4 w-4" /> {success}
        </p>
      )}

      {formOpen && (
        <section className={`${cardClass} mt-4 p-4`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-800">แจ้งซ่อมกล้อง</h2>
              <p className="mt-1 text-[10px] text-slate-500">เลือกกล้องในโซนที่คุณเข้าถึง และอธิบายอาการที่พบ</p>
            </div>
            <button className="text-[10px] text-slate-400 hover:text-slate-600" type="button" onClick={() => setFormOpen(false)}>ปิด</button>
          </div>
          <form className="mt-3 grid gap-3" onSubmit={handleSubmit}>
            <label className={labelClass}>
              กล้องที่ต้องการแจ้งซ่อม
              <select className={fieldClass} required value={cameraId} onChange={(event) => setCameraId(event.target.value)}>
                <option value="">-- เลือกกล้อง --</option>
                {visibleCameras.map((camera) => (
                  <option key={camera.id} value={camera.id}>
                    {camera.id} · {camera.name} ({zoneLabel(camera.zone)})
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              หัวข้อ
              <input className={fieldClass} placeholder="เช่น ภาพสั่น กล้องออฟไลน์" required value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label className={labelClass}>
              รายละเอียด
              <textarea className="min-h-[90px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15" placeholder="อธิบายอาการและช่วงเวลาที่พบปัญหา" required value={detail} onChange={(event) => setDetail(event.target.value)} />
            </label>
            {error && <p className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[10px] text-rose-600">{error}</p>}
            <div className="flex justify-end">
              <button className="flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-[11px] font-semibold text-white transition hover:bg-blue-700" type="submit">
                <FiTool className="h-4 w-4" /> ส่งเรื่องแจ้งซ่อม
              </button>
            </div>
          </form>
        </section>
      )}

      <section className={`${cardClass} mt-4 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800">{currentUser?.role === "user" ? "รายการแจ้งซ่อมของฉัน" : "เรื่องแจ้งซ่อมจากผู้ใช้งาน"}</h2>
            <p className="mt-1 text-[10px] text-slate-500">{isManager ? "Admin และ Manager เปลี่ยนสถานะงานซ่อมได้" : "ติดตามสถานะงานซ่อมที่คุณแจ้งไว้"}</p>
          </div>
          <div className="flex flex-wrap gap-1">
            {filterButtons.map((item) => (
              <button
                key={item.key}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10px] ${filter === item.key ? "bg-blue-50 font-semibold text-blue-600" : "text-slate-500 hover:bg-slate-100"}`}
                type="button"
                onClick={() => setFilter(item.key)}
              >
                {item.label}
                <span className={`rounded px-1 py-0.5 text-[9px] ${filter === item.key ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"}`}>{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((repair) => {
            const expanded = expandedId === repair.id;
            return (
              <article key={repair.id} className="p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${repair.status === "done" ? "bg-emerald-50 text-emerald-600" : repair.status === "in_progress" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-500"}`}>
                    <FiTool className="h-4 w-4" />
                  </span>
                  <div className="min-w-[180px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[11px] text-slate-800">{repair.title}</strong>
                      <span className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${repairStatusClass[repair.status]}`}>{repairStatusLabels[repair.status]}</span>
                    </div>
                    <p className="mt-1 text-[10px] leading-5 text-slate-500">{repair.detail}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] text-slate-400">
                      <span className="font-medium text-slate-500">{repair.id}</span>
                      <span>·</span>
                      <span>{repair.cameraId} {repair.cameraName}</span>
                      <span>·</span>
                      <span>{zoneLabel(repair.zone)}</span>
                      <span>·</span>
                      <span>แจ้งโดย {repair.reporterName}</span>
                      <span>·</span>
                      <span>{formatDateTime(repair.createdAt)}</span>
                    </div>
                    {repair.note && <p className="mt-1.5 rounded bg-slate-50 px-2 py-1 text-[9px] text-slate-500">หมายเหตุ: {repair.note}</p>}
                  </div>
                  {isManager && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <select
                        aria-label={`สถานะงาน ${repair.id}`}
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[9px] text-slate-600 outline-none focus:border-blue-400"
                        value={repair.status}
                        onChange={(event) => updateRepair(repair.id, { status: event.target.value as RepairStatus })}
                      >
                        <option value="pending">รอดำเนินการ</option>
                        <option value="in_progress">กำลังซ่อม</option>
                        <option value="done">เสร็จสิ้น</option>
                      </select>
                      <button
                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
                        title="เพิ่มหมายเหตุ"
                        type="button"
                        onClick={() => {
                          setExpandedId(expanded ? "" : repair.id);
                          setNoteDraft(repair.note);
                        }}
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                {expanded && isManager && (
                  <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg bg-slate-50 p-2.5">
                    <label className={`${labelClass} min-w-[220px] flex-1`}>
                      หมายเหตุการซ่อม
                      <input className={`${fieldClass} h-9`} placeholder="เช่น ทีมช่างเข้าตรวจสอบแล้ว" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} />
                    </label>
                    <button
                      className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[10px] font-semibold text-white transition hover:bg-blue-700"
                      type="button"
                      onClick={() => {
                        updateRepair(repair.id, { note: noteDraft });
                        setExpandedId("");
                      }}
                    >
                      <FiSave className="h-3.5 w-3.5" /> บันทึกหมายเหตุ
                    </button>
                  </div>
                )}
              </article>
            );
          })}
          {filtered.length === 0 && (
            <p className="px-4 py-10 text-center text-[11px] text-slate-500">ไม่พบรายการแจ้งซ่อมในสถานะนี้</p>
          )}
        </div>
      </section>
    </>
  );
}

function AllReportsPage({ search }: { search: string }) {
  const { repairs, isManager, updateRepair } = useAuth();
  const [status, setStatus] = useState<"all" | RepairStatus>("all");
  const [zone, setZone] = useState<"all" | ZoneKey>("all");
  const [expandedId, setExpandedId] = useState("");
  const [noteDraft, setNoteDraft] = useState("");

  if (!isManager) {
    return (
      <>
        <PageTitle title="รายงานทั้งหมด" description="เฉพาะ Manager และ Admin เท่านั้นที่เข้าถึงหน้านี้" />
        <section className={`${cardClass} mt-6 p-8 text-center`}>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-500"><FiShield className="h-6 w-6" /></span>
          <h2 className="mt-3 text-sm font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึงหน้านี้</h2>
          <p className="mt-1 text-[10px] text-slate-500">กรุณาเข้าสู่ระบบด้วยบัญชี Manager หรือ Admin</p>
        </section>
      </>
    );
  }

  const counts = {
    all: repairs.length,
    pending: repairs.filter((repair) => repair.status === "pending").length,
    in_progress: repairs.filter((repair) => repair.status === "in_progress").length,
    done: repairs.filter((repair) => repair.status === "done").length,
  };

  const query = search.trim().toLowerCase();
  const filtered = repairs
    .filter((repair) => {
      const matchesSearch = `${repair.id} ${repair.title} ${repair.detail} ${repair.cameraId} ${repair.cameraName} ${repair.reporterName}`
        .toLowerCase()
        .includes(query);
      const matchesStatus = status === "all" || repair.status === status;
      const matchesZone = zone === "all" || repair.zone === zone;
      return matchesSearch && matchesStatus && matchesZone;
    })
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt));

  const statusFilters: { key: "all" | RepairStatus; label: string; count: number }[] = [
    { key: "all", label: "ทั้งหมด", count: counts.all },
    { key: "pending", label: "รอดำเนินการ", count: counts.pending },
    { key: "in_progress", label: "กำลังซ่อม", count: counts.in_progress },
    { key: "done", label: "เสร็จสิ้น", count: counts.done },
  ];

  const borderTone: Record<RepairStatus, string> = {
    pending: "border-l-rose-400",
    in_progress: "border-l-amber-400",
    done: "border-l-emerald-400",
  };

  return (
    <>
      <PageTitle
        title="รายงานทั้งหมด"
        description="รวมรายงานแจ้งซ่อมจากผู้ใช้งานทุกคน พร้อมสถานะและหมายเหตุการซ่อม"
      >
        <span className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-[9px] font-medium text-blue-700">
          <FiFileText className="h-3.5 w-3.5" /> {filtered.length} รายงานที่แสดง
        </span>
      </PageTitle>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="รายงานทั้งหมด" value={`${counts.all} รายการ`} detail="จากผู้ใช้งานทุกคน" icon={FiFileText} color="bg-blue-50 text-blue-600" badge="ทั้งหมด" />
        <StatCard title="รอดำเนินการ" value={`${counts.pending} รายการ`} detail="รอรับเรื่องและตรวจสอบ" icon={FiAlertTriangle} color="bg-rose-50 text-rose-500" badge="ใหม่" />
        <StatCard title="กำลังซ่อม" value={`${counts.in_progress} รายการ`} detail="ทีมช่างกำลังดำเนินการ" icon={FiActivity} color="bg-amber-50 text-amber-600" badge="ระหว่างซ่อม" />
        <StatCard title="เสร็จสิ้น" value={`${counts.done} รายการ`} detail="ปิดงานเรียบร้อยแล้ว" icon={FiCheckCircle} color="bg-emerald-50 text-emerald-600" badge="สำเร็จ" />
      </section>

      <section className={`${cardClass} mt-4 p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold text-slate-800">สรุปรายงานตามโซน</h2>
            <p className="mt-1 text-[9px] text-slate-500">จำนวนรายงานและงานที่ยังไม่เสร็จในแต่ละพื้นที่</p>
          </div>
          <span className="text-[9px] text-slate-400">ค้นหาเลขที่รายงาน/กล้อง/ผู้แจ้งได้จากช่องค้นหาด้านบน</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {zones.map((area) => {
            const zoneRepairs = repairs.filter((repair) => repair.zone === area.key);
            const open = zoneRepairs.filter((repair) => repair.status !== "done").length;
            return (
              <button
                key={area.key}
                className={`rounded-xl border p-3 text-left transition ${zone === area.key ? "border-blue-400 bg-blue-50/60" : "border-slate-200 bg-white hover:border-slate-300"}`}
                type="button"
                onClick={() => setZone(zone === area.key ? "all" : area.key)}
              >
                <strong className="block text-[10px] text-slate-700">{area.label}</strong>
                <span className="mt-1 block text-[17px] font-bold text-slate-800">{zoneRepairs.length}</span>
                <span className={`mt-0.5 block text-[8px] ${open > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                  {open > 0 ? `ค้าง ${open} รายการ` : "ไม่มีงานค้าง"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className={`${cardClass} mt-4 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800">รายการรายงาน</h2>
            <p className="mt-1 text-[10px] text-slate-500">เรียงจากรายงานล่าสุด · Manager/Admin เปลี่ยนสถานะและบันทึกหมายเหตุได้</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="กรองตามโซน"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[9px] text-slate-600 outline-none focus:border-blue-400"
              value={zone}
              onChange={(event) => setZone(event.target.value as "all" | ZoneKey)}
            >
              <option value="all">ทุกโซน</option>
              {zones.map((area) => <option key={area.key} value={area.key}>{area.label}</option>)}
            </select>
            <div className="flex flex-wrap gap-1">
              {statusFilters.map((item) => (
                <button
                  key={item.key}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10px] ${status === item.key ? "bg-blue-50 font-semibold text-blue-600" : "text-slate-500 hover:bg-slate-100"}`}
                  type="button"
                  onClick={() => setStatus(item.key)}
                >
                  {item.label}
                  <span className={`rounded px-1 py-0.5 text-[9px] ${status === item.key ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"}`}>{item.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((repair) => {
            const expanded = expandedId === repair.id;
            return (
              <article key={repair.id} className={`border-l-4 p-4 transition hover:bg-slate-50/60 ${borderTone[repair.status]}`}>
                <div className="flex flex-wrap items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${repair.status === "done" ? "bg-emerald-50 text-emerald-600" : repair.status === "in_progress" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-500"}`}>
                    <FiTool className="h-4 w-4" />
                  </span>
                  <div className="min-w-[200px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[12px] text-slate-800">{repair.title}</strong>
                      <span className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${repairStatusClass[repair.status]}`}>{repairStatusLabels[repair.status]}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[8px] text-slate-500">{repair.id}</span>
                    </div>
                    <p className="mt-1 text-[10px] leading-5 text-slate-500">{repair.detail}</p>
                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[9px] text-slate-500 sm:grid-cols-4">
                      <span className="flex min-w-0 items-center gap-1"><FiCamera className="h-3 w-3 shrink-0 text-slate-400" /><span className="truncate">{repair.cameraId} · {repair.cameraName}</span></span>
                      <span className="flex min-w-0 items-center gap-1"><FiMapPin className="h-3 w-3 shrink-0 text-slate-400" /><span className="truncate">{zoneLabel(repair.zone)}</span></span>
                      <span className="flex min-w-0 items-center gap-1"><FiUsers className="h-3 w-3 shrink-0 text-slate-400" /><span className="truncate">{repair.reporterName}</span></span>
                      <span className="flex min-w-0 items-center gap-1"><FiClock className="h-3 w-3 shrink-0 text-slate-400" /><span className="truncate">{formatDateTime(repair.createdAt)}</span></span>
                    </div>
                    {repair.note && <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[9px] text-slate-500">หมายเหตุ: {repair.note}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <select
                      aria-label={`สถานะงาน ${repair.id}`}
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[9px] text-slate-600 outline-none focus:border-blue-400"
                      value={repair.status}
                      onChange={(event) => updateRepair(repair.id, { status: event.target.value as RepairStatus })}
                    >
                      <option value="pending">รอดำเนินการ</option>
                      <option value="in_progress">กำลังซ่อม</option>
                      <option value="done">เสร็จสิ้น</option>
                    </select>
                    <button
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
                      title="เพิ่มหมายเหตุ"
                      type="button"
                      onClick={() => {
                        setExpandedId(expanded ? "" : repair.id);
                        setNoteDraft(repair.note);
                      }}
                    >
                      <FiEdit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {expanded && (
                  <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg bg-slate-50 p-2.5">
                    <label className={`${labelClass} min-w-[220px] flex-1`}>
                      หมายเหตุการซ่อม
                      <input className={`${fieldClass} h-9`} placeholder="เช่น ทีมช่างเข้าตรวจสอบแล้ว" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} />
                    </label>
                    <button
                      className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[10px] font-semibold text-white transition hover:bg-blue-700"
                      type="button"
                      onClick={() => {
                        updateRepair(repair.id, { note: noteDraft });
                        setExpandedId("");
                      }}
                    >
                      <FiSave className="h-3.5 w-3.5" /> บันทึกหมายเหตุ
                    </button>
                  </div>
                )}
              </article>
            );
          })}
          {filtered.length === 0 && (
            <p className="px-4 py-12 text-center text-[11px] text-slate-500">ไม่พบรายงานที่ตรงกับตัวกรองหรือคำค้นหา</p>
          )}
        </div>
      </section>
    </>
  );
}

function ZoneToggle({
  user,
  disabled,
  onChange,
}: {
  user: User;
  disabled: boolean;
  onChange: (zone: ZoneKey) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {zones.map((zone) => {
        const checked = user.zones.includes(zone.key);
        return (
          <button
            key={zone.key}
            className={`rounded-md border px-1.5 py-1 text-[8px] transition ${
              checked
                ? "border-blue-400 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
            } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            disabled={disabled}
            title={zone.label}
            type="button"
            onClick={() => onChange(zone.key)}
          >
            {zone.label}
          </button>
        );
      })}
    </div>
  );
}

function UsersPage() {
  const { users, currentUser, isAdmin, addUser, updateUser, deleteUser, toggleZone, toggleActive } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<{ name: string; username: string; password: string; role: Role; zones: ZoneKey[] }>({
    name: "",
    username: "",
    password: DEFAULT_PASSWORD,
    role: "user",
    zones: ["A", "B"],
  });

  if (!isAdmin) {
    return (
      <>
        <PageTitle title="ผู้ใช้งาน" description="เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่จัดการสิทธิ์ได้" />
        <section className={`${cardClass} mt-6 p-8 text-center`}>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-500"><FiShield className="h-6 w-6" /></span>
          <h2 className="mt-3 text-sm font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึงหน้านี้</h2>
          <p className="mt-1 text-[10px] text-slate-500">กรุณาเข้าสู่ระบบด้วยบัญชี Admin เพื่อจัดการผู้ใช้และสิทธิ์รายโซน</p>
        </section>
      </>
    );
  }

  function openAdd() {
    setError("");
    setForm({ name: "", username: "", password: DEFAULT_PASSWORD, role: "user", zones: ["A", "B"] });
    setModalOpen(true);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = addUser(form);
    if (!result.ok) {
      setError(result.error ?? "เพิ่มผู้ใช้ไม่สำเร็จ");
      return;
    }
    setModalOpen(false);
  }

  const adminCount = users.filter((user) => user.role === "admin").length;
  const restrictedCount = users.filter((user) => user.role === "user").length;

  return (
    <>
      <PageTitle title="ผู้ใช้งาน" description="จัดการบัญชี กำหนด Role และสิทธิ์การเข้าถึงรายโซน">
        <button className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[10px] font-semibold text-white transition hover:bg-blue-700" type="button" onClick={openAdd}>
          <FiUserPlus className="h-4 w-4" /> เพิ่มผู้ใช้
        </button>
      </PageTitle>

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard title="บัญชีทั้งหมด" value={`${users.length} บัญชี`} detail="บัญชีที่จัดเก็บใน localStorage" icon={FiUsers} color="bg-blue-50 text-blue-600" badge="ผู้ใช้งาน" />
        <StatCard title="ผู้ดูแลระบบ" value={`${adminCount} บัญชี`} detail="เข้าถึงได้ทุกโซนและจัดการระบบ" icon={FiShield} color="bg-violet-50 text-violet-600" badge="Admin" />
        <StatCard title="ผู้ใช้จำกัดโซน" value={`${restrictedCount} บัญชี`} detail="กำหนดโซนที่เข้าถึงได้ทีละบัญชี" icon={FiMapPin} color="bg-emerald-50 text-emerald-600" badge="ตามสิทธิ์" />
      </section>

      <section className={`${cardClass} mt-6 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800">บัญชีผู้ใช้งาน</h2>
            <p className="mt-1 text-[10px] text-slate-500">แก้ไข Role · เปิด/ปิดบัญชี · กำหนดโซนที่เข้าถึงได้</p>
          </div>
          <span className="rounded bg-slate-100 px-2 py-1 text-[9px] text-slate-500">รหัสเริ่มต้นทุก Role: {DEFAULT_PASSWORD}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {users.map((user) => {
            const isSelf = user.id === currentUser?.id;
            return (
              <article key={user.id} className="flex flex-wrap items-start gap-3 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-900 text-[11px] font-bold text-white">
                  {initials(user.name)}
                </span>
                <div className="min-w-[170px] flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="text-[11px] text-slate-800">{user.name}</strong>
                    {isSelf && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[8px] text-slate-500">บัญชีของคุณ</span>}
                    <span className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${user.active ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                      {user.active ? "ใช้งานอยู่" : "ระงับการใช้งาน"}
                    </span>
                  </div>
                  <p className="mt-1 text-[9px] text-slate-400">@{user.username} · สร้างเมื่อ {formatDateTime(user.createdAt)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${roleBadgeClass[user.role]}`}>{roleLabels[user.role]}</span>
                    <span className="text-[8px] text-slate-400">{user.zones.length} โซน</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <label className="grid gap-1 text-[9px] text-slate-500">
                    Role
                    <select
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[9px] text-slate-600 outline-none focus:border-blue-400"
                      disabled={isSelf}
                      value={user.role}
                      onChange={(event) => {
                        const result = updateUser(user.id, { role: event.target.value as Role });
                        if (!result.ok) setError(result.error ?? "");
                        else setError("");
                      }}
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="user">User</option>
                    </select>
                  </label>
                  <div className="grid gap-1 text-[9px] text-slate-500">
                    โซนที่เข้าถึงได้
                    <ZoneToggle
                      disabled={user.role !== "user"}
                      user={user}
                      onChange={(zone) => toggleZone(user.id, zone)}
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
                      title="รีเซ็ตรหัสผ่านเป็น 123456"
                      type="button"
                      onClick={() => {
                        if (!window.confirm(`รีเซ็ตรหัสผ่านของ ${user.username} เป็น ${DEFAULT_PASSWORD}?`)) return;
                        const result = updateUser(user.id, { password: DEFAULT_PASSWORD });
                        setError(result.ok ? "" : (result.error ?? ""));
                      }}
                    >
                      <FiRefreshCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-amber-300 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={isSelf}
                      title={isSelf ? "ไม่สามารถระงับบัญชีตัวเองได้" : "เปิด/ปิดบัญชี"}
                      type="button"
                      onClick={() => toggleActive(user.id)}
                    >
                      <FiCheckCircle className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-300 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={isSelf}
                      title={isSelf ? "ไม่สามารถลบบัญชีตัวเองได้" : "ลบบัญชี"}
                      type="button"
                      onClick={() => {
                        if (!window.confirm(`ต้องการลบบัญชี ${user.username} ใช่หรือไม่?`)) return;
                        deleteUser(user.id);
                      }}
                    >
                      <FiTrash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {error && <p className="border-t border-rose-100 bg-rose-50 px-4 py-2.5 text-[10px] text-rose-600">{error}</p>}
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[9px] leading-5 text-slate-500">
          ข้อมูลบัญชีและสิทธิ์ถูกเก็บใน localStorage ของเบราว์เซอร์ · การเปลี่ยน Role มีผลทันทีเมื่อผู้ใช้เข้าสู่ระบบครั้งถัดไป
        </div>
      </section>

      {modalOpen && (
        <Modal title="เพิ่มผู้ใช้งาน" subtitle="ตั้ง Role และโซนที่เข้าถึงได้ (รหัสเริ่มต้น 123456)" onClose={() => setModalOpen(false)}>
          <form className="grid gap-3" onSubmit={submit}>
            <label className={labelClass}>
              ชื่อ-นามสกุล
              <input className={fieldClass} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={labelClass}>
                ชื่อผู้ใช้
                <input className={fieldClass} required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
              </label>
              <label className={labelClass}>
                รหัสผ่าน
                <input className={fieldClass} minLength={6} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
              </label>
            </div>
            <label className={labelClass}>
              Role
              <select className={fieldClass} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as Role })}>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="user">User</option>
              </select>
            </label>
            {form.role === "user" && (
              <div className="grid gap-1.5">
                <span className="text-[10px] font-medium text-slate-600">โซนที่เข้าถึงได้</span>
                <div className="flex flex-wrap gap-1.5">
                  {zones.map((zone) => {
                    const checked = form.zones.includes(zone.key);
                    return (
                      <button
                        key={zone.key}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[10px] transition ${checked ? "border-blue-400 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-500"}`}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            zones: checked ? form.zones.filter((item) => item !== zone.key) : [...form.zones, zone.key],
                          })
                        }
                      >
                        <span className={`grid h-4 w-4 place-items-center rounded border ${checked ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 text-transparent"}`}><FiCheck className="h-3 w-3" /></span>
                        {zone.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {error && <p className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[10px] text-rose-600">{error}</p>}
            <button className="mt-1 flex h-10 items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-[11px] font-semibold text-white transition hover:bg-blue-700" type="submit">
              <FiUserPlus className="h-4 w-4" /> เพิ่มผู้ใช้
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}

function SettingsPage() {
  const { currentUser, users, cameras, repairs } = useAuth();
  const services = [
    { name: "ระบบกล้องวงจรปิด", detail: `กล้องออนไลน์ ${cameras.filter((camera) => camera.status === "online").length} จาก ${cameras.length} ตัว`, status: "ปกติ" },
    { name: "ระบบแจ้งซ่อม", detail: `งานรอดำเนินการ ${repairs.filter((repair) => repair.status === "pending").length} รายการ`, status: "ปกติ" },
    { name: "ความพร้อมใช้งาน", detail: "ประสิทธิภาพย้อนหลัง 7 วัน", status: "99.2%" },
  ];
  return (
    <>
      <PageTitle title="ตั้งค่าระบบ" description="ข้อมูลการตั้งค่า บัญชีผู้ใช้ และสถานะบริการของ CCTV Central" />
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <article className={`${cardClass} p-4`}>
          <h2 className="text-sm font-bold text-slate-800">สถานะบริการ</h2>
          <p className="mt-1 text-[10px] text-slate-500">สรุปสถานะระบบที่มีในข้อมูลปัจจุบัน</p>
          <div className="mt-3 divide-y divide-slate-100">
            {services.map((service) => <div key={service.name} className="flex items-center justify-between gap-3 py-3"><span><strong className="block text-[10px] text-slate-700">{service.name}</strong><small className="mt-1 block text-[9px] text-slate-400">{service.detail}</small></span><span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] text-emerald-700"><FiCheckCircle className="h-3 w-3" />{service.status}</span></div>)}
          </div>
        </article>
        <article className={`${cardClass} p-4`}>
          <h2 className="text-sm font-bold text-slate-800">ข้อมูลทั่วไป</h2>
          <p className="mt-1 text-[10px] text-slate-500">รายละเอียดการใช้งานระบบ</p>
          <dl className="mt-3 divide-y divide-slate-100">
            <div className="flex justify-between gap-3 py-3 text-[10px]"><dt className="text-slate-500">ชื่อระบบ</dt><dd className="font-medium text-slate-700">CCTV Central</dd></div>
            <div className="flex justify-between gap-3 py-3 text-[10px]"><dt className="text-slate-500">องค์กร</dt><dd className="font-medium text-slate-700">สำนักงานใหญ่</dd></div>
            <div className="flex justify-between gap-3 py-3 text-[10px]"><dt className="text-slate-500">ภาษา</dt><dd className="font-medium text-slate-700">ภาษาไทย</dd></div>
            <div className="flex justify-between gap-3 py-3 text-[10px]"><dt className="text-slate-500">ผู้ใช้งานปัจจุบัน</dt><dd className="font-medium text-slate-700">{currentUser?.name ?? "-"} ({currentUser ? roleLabels[currentUser.role] : "-"})</dd></div>
            <div className="flex justify-between gap-3 py-3 text-[10px]"><dt className="text-slate-500">บัญชีในระบบ</dt><dd className="font-medium text-slate-700">{users.length} บัญชี</dd></div>
            <div className="flex justify-between gap-3 py-3 text-[10px]"><dt className="text-slate-500">รหัสผ่านเริ่มต้น</dt><dd className="font-medium text-slate-700">{DEFAULT_PASSWORD} (ทุก Role)</dd></div>
          </dl>
        </article>
      </section>
      <p className="mt-4 text-[9px] text-slate-400">ข้อมูลทั้งหมด (บัญชี, สิทธิ์, กล้อง, งานซ่อม) ถูกจัดเก็บไว้ใน localStorage ของเบราว์เซอร์</p>
    </>
  );
}

const descriptions: Record<MenuKey, string> = {
  "ภาพรวม": "หน้าหลัก",
  "กล้องทั้งหมด": "จัดการและติดตามกล้อง",
  "แผนที่": "ตำแหน่งอุปกรณ์",
  "ภาพย้อนหลัง": "เล่นภาพย้อนหลังทุก Role",
  "เหตุการณ์": "การแจ้งเตือนและกิจกรรม",
  "แจ้งซ่อม": "แจ้งและติดตามงานซ่อม",
  "รายงานทั้งหมด": "รายงานแจ้งซ่อมทั้งหมด",
  "ผู้ใช้งาน": "บัญชีและสิทธิ์การใช้งาน",
  "ตั้งค่าระบบ": "สถานะและข้อมูลระบบ",
};

export default function Dashboard() {
  const router = useRouter();
  const { currentUser, isAdmin, isManager, repairs, logout } = useAuth();
  const [activeNav, setActiveNav] = useState<MenuKey>("ภาพรวม");
  const [search, setSearch] = useState("");

  // Keep the screen and breadcrumb inside the current role's permissions without
  // an extra render pass (e.g. after a role change finishes).
  const nav: MenuKey =
    (activeNav === "ผู้ใช้งาน" && !isAdmin) ||
    (activeNav === "รายงานทั้งหมด" && !isManager)
      ? "ภาพรวม"
      : activeNav;

  const pendingCount = repairs.filter((repair) => {
    if (repair.status === "pending") {
      return isManager ? true : repair.reporterId === currentUser?.id;
    }
    return false;
  }).length;

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div className="dashboard-theme min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeNav={nav} onSelect={setActiveNav} />
      <div className="md:ml-[248px]">
        <header className="dashboard-topbar sticky top-0 z-[5] flex h-[67px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>หน้าหลัก</span><FiChevronRight className="h-3.5 w-3.5" />
            <strong className="font-semibold text-slate-700">{nav}</strong>
          </div>
          <div className="flex items-center gap-2.5 md:gap-4">
            <label className="flex h-9 w-9 items-center justify-center gap-2 rounded-lg border border-transparent bg-transparent text-slate-400 focus-within:w-52 focus-within:justify-start focus-within:border-slate-200 focus-within:bg-slate-50 focus-within:px-2 md:w-[252px] md:justify-start md:border-slate-200 md:bg-slate-50 md:px-2">
              <FiSearch className="h-4 w-4 shrink-0" />
              <input aria-label="ค้นหากล้องหรือเหตุการณ์" placeholder="ค้นหากล้อง, เหตุการณ์..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-0 bg-transparent text-[10px] text-slate-700 outline-none placeholder:text-slate-400 focus:w-full md:w-full" />
            </label>
            <button className="relative grid h-8 w-8 place-items-center rounded-lg text-slate-600 hover:bg-slate-100" aria-label="การแจ้งเตือน" type="button" onClick={() => setActiveNav("แจ้งซ่อม")}>
              <FiBell className="h-[18px] w-[18px]" />
              {pendingCount > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full border border-white bg-rose-500" />}
            </button>
            <span className="hidden h-7 w-px bg-slate-200 sm:block" />
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-900 text-[10px] font-bold text-white">{currentUser ? initials(currentUser.name) : "?"}</span>
              <span className="hidden text-[11px] font-semibold text-slate-600 sm:block">{currentUser?.name ?? "ผู้ใช้งาน"}</span>
              <span className={`hidden rounded-full px-2 py-0.5 text-[8px] font-medium sm:block ${currentUser ? roleBadgeClass[currentUser.role] : "bg-slate-100 text-slate-500"}`}>
                {currentUser ? roleLabels[currentUser.role] : "-"}
              </span>
              <button aria-label="ออกจากระบบ" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500" title="ออกจากระบบ" type="button" onClick={handleLogout}>
                <FiLogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="dashboard-main mx-auto w-full max-w-[1510px] px-4 py-6 pb-24 md:px-6 md:pb-6 lg:px-9 lg:py-[29px]">
          {nav === "ภาพรวม" && <Overview search={search} onSelect={setActiveNav} />}
          {nav === "กล้องทั้งหมด" && <CamerasPage search={search} />}
          {nav === "แผนที่" && <MapPage />}
          {nav === "ภาพย้อนหลัง" && <PlaybackPage search={search} />}
          {nav === "เหตุการณ์" && <EventsPage search={search} />}
          {nav === "แจ้งซ่อม" && <RepairsPage />}
          {nav === "รายงานทั้งหมด" && <AllReportsPage search={search} />}
          {nav === "ผู้ใช้งาน" && <UsersPage />}
          {nav === "ตั้งค่าระบบ" && <SettingsPage />}
          <footer className="mt-5 flex justify-between border-t border-slate-200/80 pt-3 text-[8px] text-slate-400">
            <span>© 2026 CCTV Central · {descriptions[nav]}</span>
            <span className="flex items-center gap-1.5">ระบบทำงานปกติ <span className="h-1 w-1 rounded-full bg-emerald-500" /></span>
          </footer>
        </main>
      </div>
    </div>
  );
}
