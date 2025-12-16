export {};

declare global {
  interface Window {
    electronAPI: {
      getDesktopSource: () => Promise<{ id: string; name: string }>;
      getAppVersion?: () => Promise<string>;
      getAppPath?: () => Promise<string>;
      onMenuNewRecording?: (cb: (...args: any[]) => void) => void;
      onMenuOpenRecording?: (cb: (...args: any[]) => void) => void;
      removeAllListeners?: (channel: string) => void;
    };
  }

  // Tambahan biar TypeScript nggak error waktu pakai mandatory
  interface MediaTrackConstraints {
    mandatory?: {
      chromeMediaSource?: "desktop" | "screen" | "window";
      chromeMediaSourceId?: string;
    };
  }
}
