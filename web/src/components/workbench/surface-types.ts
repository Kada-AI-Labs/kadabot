export type SurfaceGuard = { dirty: boolean; busy: boolean };
export type SurfaceOptions = {
  ticket?: string;
  navigate: (path: string, replace?: boolean) => void;
  openLink: (key: string) => Promise<void>;
  command: () => void;
  guard: (guard: SurfaceGuard) => void;
};
export type SurfaceController = { navigate: (search: string) => void; destroy: () => void };
