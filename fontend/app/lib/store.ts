// Shared types, seed data and localStorage helpers for the CCTV backoffice demo.
// Every account/role uses the default password 123456 as requested.

export type Role = "admin" | "manager" | "user";

export const DEFAULT_PASSWORD = "123456";

export const ZONE_KEYS = ["A", "B", "C", "D"] as const;
export type ZoneKey = (typeof ZONE_KEYS)[number];

export const zones: { key: ZoneKey; label: string; detail: string }[] = [
  { key: "A", label: "อาคาร A", detail: "ประตูทางเข้า · โถงต้อนรับ" },
  { key: "B", label: "ลานจอดรถ", detail: "โซน B · ชั้น 2" },
  { key: "C", label: "อาคาร C", detail: "ทางเดิน · ชั้น 3" },
  { key: "D", label: "อาคาร D", detail: "คลังสินค้า · ชั้น 1" },
];

export function zoneLabel(key: ZoneKey): string {
  return zones.find((zone) => zone.key === key)?.label ?? key;
}

export const roleLabels: Record<Role, string> = {
  admin: "ผู้ดูแลระบบ",
  manager: "ผู้จัดการ",
  user: "ผู้ใช้งาน",
};

export const roleBadgeClass: Record<Role, string> = {
  admin: "bg-violet-50 text-violet-700",
  manager: "bg-amber-50 text-amber-700",
  user: "bg-blue-50 text-blue-700",
};

export type User = {
  id: string;
  name: string;
  username: string;
  password: string;
  role: Role;
  zones: ZoneKey[];
  active: boolean;
  createdAt: string;
};

export type CameraStatus = "online" | "offline";
export type CameraTone = "amber" | "blue" | "green" | "purple" | "rose" | "slate";

export type Camera = {
  id: string;
  name: string;
  zone: ZoneKey;
  location: string;
  status: CameraStatus;
  tone: CameraTone;
};

export type RepairStatus = "pending" | "in_progress" | "done";

export type RepairRequest = {
  id: string;
  cameraId: string;
  cameraName: string;
  zone: ZoneKey;
  title: string;
  detail: string;
  reporterId: string;
  reporterName: string;
  status: RepairStatus;
  createdAt: string;
  updatedAt: string;
  note: string;
};

export const repairStatusLabels: Record<RepairStatus, string> = {
  pending: "รอดำเนินการ",
  in_progress: "กำลังซ่อม",
  done: "เสร็จสิ้น",
};

export const repairStatusClass: Record<RepairStatus, string> = {
  pending: "bg-rose-50 text-rose-600",
  in_progress: "bg-amber-50 text-amber-700",
  done: "bg-emerald-50 text-emerald-700",
};

export const seedUsers: User[] = [
  {
    id: "u-admin",
    name: "สมชาย ใจดี",
    username: "admin",
    password: DEFAULT_PASSWORD,
    role: "admin",
    zones: [...ZONE_KEYS],
    active: true,
    createdAt: "2026-01-05T08:00:00.000Z",
  },
  {
    id: "u-manager",
    name: "ปวีณา สุขใจ",
    username: "manager",
    password: DEFAULT_PASSWORD,
    role: "manager",
    zones: [...ZONE_KEYS],
    active: true,
    createdAt: "2026-01-08T08:00:00.000Z",
  },
  {
    id: "u-user",
    name: "ธนากร แสงทอง",
    username: "user",
    password: DEFAULT_PASSWORD,
    role: "user",
    zones: ["A", "B"],
    active: true,
    createdAt: "2026-01-12T08:00:00.000Z",
  },
];

export const seedCameras: Camera[] = [
  { id: "CAM-001", name: "ประตูทางเข้าหลัก", zone: "A", location: "อาคาร A · ชั้น 1", status: "online", tone: "amber" },
  { id: "CAM-002", name: "ลานจอดรถโซน B", zone: "B", location: "อาคารจอดรถ · ชั้น 2", status: "online", tone: "blue" },
  { id: "CAM-003", name: "โถงต้อนรับ", zone: "A", location: "อาคาร A · ชั้น 1", status: "offline", tone: "slate" },
  { id: "CAM-004", name: "ทางเดินอาคาร C", zone: "C", location: "อาคาร C · ชั้น 3", status: "online", tone: "green" },
  { id: "CAM-005", name: "คลังสินค้า", zone: "D", location: "อาคาร D · ชั้น 1", status: "online", tone: "purple" },
  { id: "CAM-006", name: "ทางออกด้านหลัง", zone: "A", location: "อาคาร A · ชั้น 1", status: "online", tone: "rose" },
];

export const seedRepairs: RepairRequest[] = [
  {
    id: "RP-1001",
    cameraId: "CAM-003",
    cameraName: "โถงต้อนรับ",
    zone: "A",
    title: "กล้องออฟไลน์ ไม่มีสัญญาณภาพ",
    detail: "ภาพจากกล้อง CAM-003 ขาดหายตั้งแต่ช่วงเช้า ตรวจสอบสายแล้วยังไม่กลับมา",
    reporterId: "u-user",
    reporterName: "ธนากร แสงทอง",
    status: "pending",
    createdAt: "2026-11-19T02:15:00.000Z",
    updatedAt: "2026-11-19T02:15:00.000Z",
    note: "",
  },
  {
    id: "RP-1002",
    cameraId: "CAM-002",
    cameraName: "ลานจอดรถโซน B",
    zone: "B",
    title: "ภาพสั่นและมีสัญญาณรบกวน",
    detail: "ภาพย้อนหลังช่วงกลางคืนสั่นเป็นช่วง ๆ อาจเกิดจากตัวเครื่องสั่นสะเทือน",
    reporterId: "u-user",
    reporterName: "ธนากร แสงทอง",
    status: "in_progress",
    createdAt: "2026-11-18T09:40:00.000Z",
    updatedAt: "2026-11-19T01:05:00.000Z",
    note: "ทีมช่างเข้าตรวจสอบช่วงบ่าย",
  },
];

const USERS_KEY = "cctv:users:v1";
const CAMERAS_KEY = "cctv:cameras:v1";
const REPAIRS_KEY = "cctv:repairs:v1";
export const SESSION_KEY = "cctv:session:v1";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / privacy-mode failures in the demo.
  }
}

export function loadUsers(): User[] {
  const users = readJson<User[] | null>(USERS_KEY, null);
  return Array.isArray(users) ? users : seedUsers;
}

export function saveUsers(users: User[]) {
  writeJson(USERS_KEY, users);
}

export function loadCameras(): Camera[] {
  const cameras = readJson<Camera[] | null>(CAMERAS_KEY, null);
  return Array.isArray(cameras) ? cameras : seedCameras;
}

export function saveCameras(cameras: Camera[]) {
  writeJson(CAMERAS_KEY, cameras);
}

export function loadRepairs(): RepairRequest[] {
  const repairs = readJson<RepairRequest[] | null>(REPAIRS_KEY, null);
  return Array.isArray(repairs) ? repairs : seedRepairs;
}

export function saveRepairs(repairs: RepairRequest[]) {
  writeJson(REPAIRS_KEY, repairs);
}

export function loadSession(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSession(userId: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (userId) window.localStorage.setItem(SESSION_KEY, userId);
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore.
  }
}

export function createId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
