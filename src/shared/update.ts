export type UpdateState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'current' }
  | { status: 'downloading'; version: string }
  | { status: 'ready'; version: string }
  /** An update exists but this copy cannot replace itself. */
  | { status: 'manual'; version: string }
  | { status: 'error'; message: string };

export interface DesktopBridge {
  getUpdateState(): Promise<UpdateState>;
  onUpdateState(listener: (state: UpdateState) => void): () => void;
  checkForUpdates(): Promise<void>;
  applyUpdate(): Promise<void>;
  /** Sets up the menu bar calculator. False if the key is already taken. */
  setQuick(options: import('./quick').QuickOptions): Promise<boolean>;
  hideQuick(): void;
  openMain(): void;
}
