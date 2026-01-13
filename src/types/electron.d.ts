declare global {
  interface Window {
    electron: {
      openFileDialog: () => Promise<{ filePath: string; fileName: string; content: string } | null>;
      saveFileDialog: (defaultPath?: string) => Promise<string | null>;
      saveFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
      readFile: (filePath: string) => Promise<{ success: boolean; content?: string; error?: string }>;
      saveBackup: (tabId: string, fileName: string, content: string) => Promise<{ success: boolean; backupPath?: string; error?: string }>;
      listBackups: () => Promise<{ success: boolean; backups?: Array<{ fileName: string; filePath: string; modified: Date }>; error?: string }>;
      deleteBackup: (backupPath: string) => Promise<{ success: boolean; error?: string }>;
      addRecentFile: (filePath: string) => Promise<{ success: boolean; error?: string }>;
      getRecentFiles: () => Promise<{ success: boolean; files: string[] }>;
      onMenuNewFile: (callback: () => void) => void;
      onMenuOpenFile: (callback: () => void) => void;
      onMenuSaveFile: (callback: () => void) => void;
      onMenuSaveAsFile: (callback: () => void) => void;
      onMenuCloseTab: (callback: () => void) => void;
      onMenuFind: (callback: () => void) => void;
      onMenuReplace: (callback: () => void) => void;
      onOpenRecentFile: (callback: (data: { filePath: string; fileName: string; content: string }) => void) => void;
    };
  }
}

export {};
