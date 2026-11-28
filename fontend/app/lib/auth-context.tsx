"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_PASSWORD,
  ZONE_KEYS,
  createId,
  loadCameras,
  loadRepairs,
  loadSession,
  loadUsers,
  saveCameras,
  saveRepairs,
  saveSession,
  saveUsers,
  type Camera,
  type CameraStatus,
  type CameraTone,
  type RepairRequest,
  type RepairStatus,
  type Role,
  type User,
  type ZoneKey,
} from "./store";

type Result = { ok: boolean; error?: string };

type RegisterInput = {
  name: string;
  username: string;
  password: string;
  role: Role;
  zones?: ZoneKey[];
};

type UserInput = {
  name: string;
  username: string;
  password: string;
  role: Role;
  zones: ZoneKey[];
  active?: boolean;
};

type CameraInput = {
  id?: string;
  name: string;
  zone: ZoneKey;
  location: string;
  status: CameraStatus;
  tone: CameraTone;
};

type AuthContextValue = {
  ready: boolean;
  users: User[];
  cameras: Camera[];
  repairs: RepairRequest[];
  currentUser: User | null;
  isAdmin: boolean;
  isManager: boolean;
  canAccessZone: (zone: ZoneKey) => boolean;
  login: (username: string, password: string) => Result;
  register: (input: RegisterInput) => Result;
  logout: () => void;
  addUser: (input: UserInput) => Result;
  updateUser: (id: string, patch: Partial<Omit<User, "id" | "createdAt">>) => Result;
  deleteUser: (id: string) => void;
  toggleZone: (id: string, zone: ZoneKey) => void;
  toggleActive: (id: string) => void;
  addCamera: (input: CameraInput) => Result;
  updateCamera: (id: string, patch: Partial<Omit<Camera, "id">>) => Result;
  deleteCamera: (id: string) => void;
  createRepair: (input: { cameraId: string; title: string; detail: string }) => Result;
  updateRepair: (id: string, patch: { status?: RepairStatus; note?: string }) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [repairs, setRepairs] = useState<RepairRequest[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Load the persisted demo data from localStorage after mounting so the first
  // server render and the client hydration match.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
    const storedUsers = loadUsers();
    const storedCameras = loadCameras();
    const storedRepairs = loadRepairs();
    const sessionId = loadSession();

    setUsers(storedUsers);
    setCameras(storedCameras);
    setRepairs(storedRepairs);
    setCurrentUserId(
      sessionId && storedUsers.some((user) => user.id === sessionId && user.active)
        ? sessionId
        : null,
    );
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const commitUsers = useCallback((next: User[]) => {
    setUsers(next);
    saveUsers(next);
  }, []);

  const commitCameras = useCallback((next: Camera[]) => {
    setCameras(next);
    saveCameras(next);
  }, []);

  const commitRepairs = useCallback((next: RepairRequest[]) => {
    setRepairs(next);
    saveRepairs(next);
  }, []);

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) ?? null,
    [users, currentUserId],
  );

  const isAdmin = currentUser?.role === "admin";
  const isManager = currentUser?.role === "manager" || isAdmin;

  const canAccessZone = useCallback(
    (zone: ZoneKey) => {
      if (!currentUser) return false;
      if (currentUser.role === "admin" || currentUser.role === "manager") return true;
      return currentUser.zones.includes(zone);
    },
    [currentUser],
  );

  const login = useCallback(
    (username: string, password: string): Result => {
      const key = username.trim().toLowerCase();
      if (!key || !password) {
        return { ok: false, error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" };
      }
      const user = users.find((item) => item.username.toLowerCase() === key);
      if (!user || user.password !== password) {
        return { ok: false, error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" };
      }
      if (!user.active) {
        return { ok: false, error: "บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ" };
      }
      setCurrentUserId(user.id);
      saveSession(user.id);
      return { ok: true };
    },
    [users],
  );

  const register = useCallback(
    ({ name, username, password, role, zones: selectedZones }: RegisterInput): Result => {
      const trimmedName = name.trim();
      const key = username.trim().toLowerCase();
      if (!trimmedName) return { ok: false, error: "กรุณากรอกชื่อ-นามสกุล" };
      if (key.length < 3) return { ok: false, error: "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร" };
      if (!/^[a-z0-9._-]+$/.test(key)) {
        return { ok: false, error: "ชื่อผู้ใช้ใช้ได้เฉพาะ a-z, 0-9, จุด, ขีดกลาง และขีดล่าง" };
      }
      if (password.length < 6) return { ok: false, error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" };
      if (users.some((user) => user.username.toLowerCase() === key)) {
        return { ok: false, error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว" };
      }

      const user: User = {
        id: createId("u"),
        name: trimmedName,
        username: key,
        password,
        role,
        zones: selectedZones && selectedZones.length > 0 ? selectedZones : [...ZONE_KEYS],
        active: true,
        createdAt: new Date().toISOString(),
      };
      commitUsers([...users, user]);
      setCurrentUserId(user.id);
      saveSession(user.id);
      return { ok: true };
    },
    [commitUsers, users],
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    saveSession(null);
  }, []);

  const addUser = useCallback(
    ({ name, username, password, role, zones: selectedZones }: UserInput): Result => {
      const trimmedName = name.trim();
      const key = username.trim().toLowerCase();
      if (!trimmedName) return { ok: false, error: "กรุณากรอกชื่อ-นามสกุล" };
      if (key.length < 3) return { ok: false, error: "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร" };
      if (password.length < 6) return { ok: false, error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" };
      if (users.some((user) => user.username.toLowerCase() === key)) {
        return { ok: false, error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว" };
      }
      const user: User = {
        id: createId("u"),
        name: trimmedName,
        username: key,
        password,
        role,
        zones: role === "user" ? selectedZones : [...ZONE_KEYS],
        active: true,
        createdAt: new Date().toISOString(),
      };
      commitUsers([...users, user]);
      return { ok: true };
    },
    [commitUsers, users],
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<Omit<User, "id" | "createdAt">>): Result => {
      if (patch.username !== undefined) {
        const key = patch.username.trim().toLowerCase();
        if (key.length < 3) return { ok: false, error: "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร" };
        if (
          users.some((user) => user.id !== id && user.username.toLowerCase() === key)
        ) {
          return { ok: false, error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว" };
        }
        patch = { ...patch, username: key };
      }
      if (patch.password !== undefined && patch.password.length < 6) {
        return { ok: false, error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" };
      }
      if (patch.name !== undefined && !patch.name.trim()) {
        return { ok: false, error: "กรุณากรอกชื่อ-นามสกุล" };
      }
      commitUsers(
        users.map((user) => {
          if (user.id !== id) return user;
          const nextRole = patch.role ?? user.role;
          const nextZones =
            nextRole === "user" ? (patch.zones ?? user.zones) : [...ZONE_KEYS];
          return {
            ...user,
            ...patch,
            name: patch.name !== undefined ? patch.name.trim() : user.name,
            zones: nextZones,
          };
        }),
      );
      return { ok: true };
    },
    [commitUsers, users],
  );

  const deleteUser = useCallback(
    (id: string) => {
      if (id === currentUserId) return;
      commitUsers(users.filter((user) => user.id !== id));
    },
    [commitUsers, currentUserId, users],
  );

  const toggleZone = useCallback(
    (id: string, zone: ZoneKey) => {
      commitUsers(
        users.map((user) => {
          if (user.id !== id) return user;
          const has = user.zones.includes(zone);
          return {
            ...user,
            zones: has ? user.zones.filter((item) => item !== zone) : [...user.zones, zone],
          };
        }),
      );
    },
    [commitUsers, users],
  );

  const toggleActive = useCallback(
    (id: string) => {
      if (id === currentUserId) return;
      commitUsers(
        users.map((user) => (user.id === id ? { ...user, active: !user.active } : user)),
      );
    },
    [commitUsers, currentUserId, users],
  );

  const addCamera = useCallback(
    ({ name, zone, location, status, tone }: CameraInput): Result => {
      if (!name.trim()) return { ok: false, error: "กรุณากรอกชื่อกล้อง" };
      if (!location.trim()) return { ok: false, error: "กรุณากรอกตำแหน่งติดตั้ง" };
      const nextNumber =
        cameras.reduce((max, camera) => {
          const match = camera.id.match(/(\d+)$/);
          return match ? Math.max(max, Number(match[1])) : max;
        }, 0) + 1;
      const camera: Camera = {
        id: `CAM-${String(nextNumber).padStart(3, "0")}`,
        name: name.trim(),
        zone,
        location: location.trim(),
        status,
        tone,
      };
      commitCameras([...cameras, camera]);
      return { ok: true };
    },
    [cameras, commitCameras],
  );

  const updateCamera = useCallback(
    (id: string, patch: Partial<Omit<Camera, "id">>): Result => {
      if (patch.name !== undefined && !patch.name.trim()) {
        return { ok: false, error: "กรุณากรอกชื่อกล้อง" };
      }
      if (patch.location !== undefined && !patch.location.trim()) {
        return { ok: false, error: "กรุณากรอกตำแหน่งติดตั้ง" };
      }
      commitCameras(
        cameras.map((camera) => (camera.id === id ? { ...camera, ...patch } : camera)),
      );
      return { ok: true };
    },
    [cameras, commitCameras],
  );

  const deleteCamera = useCallback(
    (id: string) => {
      commitCameras(cameras.filter((camera) => camera.id !== id));
    },
    [cameras, commitCameras],
  );

  const createRepair = useCallback(
    ({ cameraId, title, detail }: { cameraId: string; title: string; detail: string }): Result => {
      if (!currentUser) return { ok: false, error: "กรุณาเข้าสู่ระบบก่อนแจ้งซ่อม" };
      const camera = cameras.find((item) => item.id === cameraId);
      if (!camera) return { ok: false, error: "กรุณาเลือกกล้องที่ต้องการแจ้งซ่อม" };
      if (!canAccessZone(camera.zone)) {
        return { ok: false, error: "คุณไม่มีสิทธิ์เข้าถึงกล้องในโซนนี้" };
      }
      if (!title.trim()) return { ok: false, error: "กรุณากรอกหัวข้อการแจ้งซ่อม" };
      if (!detail.trim()) return { ok: false, error: "กรุณาอธิบายอาการที่พบ" };
      const now = new Date().toISOString();
      const nextNumber =
        repairs.reduce((max, repair) => {
          const match = repair.id.match(/(\d+)$/);
          return match ? Math.max(max, Number(match[1])) : max;
        }, 1000) + 1;
      const repair: RepairRequest = {
        id: `RP-${nextNumber}`,
        cameraId: camera.id,
        cameraName: camera.name,
        zone: camera.zone,
        title: title.trim(),
        detail: detail.trim(),
        reporterId: currentUser.id,
        reporterName: currentUser.name,
        status: "pending",
        createdAt: now,
        updatedAt: now,
        note: "",
      };
      commitRepairs([repair, ...repairs]);
      return { ok: true };
    },
    [cameras, canAccessZone, commitRepairs, currentUser, repairs],
  );

  const updateRepair = useCallback(
    (id: string, patch: { status?: RepairStatus; note?: string }) => {
      commitRepairs(
        repairs.map((repair) =>
          repair.id === id
            ? { ...repair, ...patch, updatedAt: new Date().toISOString() }
            : repair,
        ),
      );
    },
    [commitRepairs, repairs],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      users,
      cameras,
      repairs,
      currentUser,
      isAdmin,
      isManager,
      canAccessZone,
      login,
      register,
      logout,
      addUser,
      updateUser,
      deleteUser,
      toggleZone,
      toggleActive,
      addCamera,
      updateCamera,
      deleteCamera,
      createRepair,
      updateRepair,
    }),
    [
      ready,
      users,
      cameras,
      repairs,
      currentUser,
      isAdmin,
      isManager,
      canAccessZone,
      login,
      register,
      logout,
      addUser,
      updateUser,
      deleteUser,
      toggleZone,
      toggleActive,
      addCamera,
      updateCamera,
      deleteCamera,
      createRepair,
      updateRepair,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export { DEFAULT_PASSWORD };
