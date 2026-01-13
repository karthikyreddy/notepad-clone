import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  saveFileDialog: (defaultPath?: string) => ipcRenderer.invoke('save-file-dialog', defaultPath),
  saveFile: (filePath: string, content: string) => ipcRenderer.invoke('save-file', filePath, content),
  readFile: (filePath: string) => ipcRenderer.invoke('read-file', filePath),
  saveBackup: (tabId: string, fileName: string, content: string) => 
    ipcRenderer.invoke('save-backup', tabId, fileName, content),
  listBackups: () => ipcRenderer.invoke('list-backups'),
  deleteBackup: (backupPath: string) => ipcRenderer.invoke('delete-backup', backupPath),
  addRecentFile: (filePath: string) => ipcRenderer.invoke('add-recent-file', filePath),
  getRecentFiles: () => ipcRenderer.invoke('get-recent-files'),
  onMenuNewFile: (callback: () => void) => ipcRenderer.on('menu-new-file', callback),
  onMenuOpenFile: (callback: () => void) => ipcRenderer.on('menu-open-file', callback),
  onMenuSaveFile: (callback: () => void) => ipcRenderer.on('menu-save-file', callback),
  onMenuSaveAsFile: (callback: () => void) => ipcRenderer.on('menu-save-as-file', callback),
  onMenuCloseTab: (callback: () => void) => ipcRenderer.on('menu-close-tab', callback),
  onMenuFind: (callback: () => void) => ipcRenderer.on('menu-find', callback),
  onMenuReplace: (callback: () => void) => ipcRenderer.on('menu-replace', callback),
  onOpenRecentFile: (callback: (data: any) => void) => ipcRenderer.on('open-recent-file', (event, data) => callback(data)),
});
