export type SurfaceGuard = { dirty: boolean; busy: boolean };
export type SurfaceOptions = {
  ticket?: string;
  workbenchLink: (signal: AbortSignal) => Promise<{ url: string }>;
  onDisconnect: () => void;
  navigate: (path: string, replace?: boolean) => void;
  guard: (guard: SurfaceGuard) => void;
};
export type SurfaceController = { navigate: (search: string) => void; destroy: () => void };
