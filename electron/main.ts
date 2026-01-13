import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Load the app
  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  createMenu();
}

function createMenu() {
  // Build recent files submenu
  const recentFilesSubmenu = recentFiles.slice(0, 10).map((filePath) => ({
    label: path.basename(filePath),
    click: async () => {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        mainWindow?.webContents.send('open-recent-file', {
          filePath,
          fileName: path.basename(filePath),
          content,
        });
      } catch (error) {
        console.error('Failed to open recent file:', error);
      }
    },
  }));

  if (recentFilesSubmenu.length === 0) {
    recentFilesSubmenu.push({ label: 'No recent files', enabled: false } as any);
  }

  const template: any = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow?.webContents.send('menu-new-file');
          },
        },
        {
          label: 'Open',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            mainWindow?.webContents.send('menu-open-file');
          },
        },
        {
          label: 'Open Recent',
          submenu: recentFilesSubmenu,
        },
        { type: 'separator' },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: () => {
            mainWindow?.webContents.send('menu-save-file');
          },
        },
        {
          label: 'Save As',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => {
            mainWindow?.webContents.send('menu-save-as-file');
          },
        },
        { type: 'separator' },
        {
          label: 'Close Tab',
          accelerator: 'CmdOrCtrl+W',
          click: () => {
            mainWindow?.webContents.send('menu-close-tab');
          },
        },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { type: 'separator' },
        {
          label: 'Find',
          accelerator: 'CmdOrCtrl+F',
          click: () => {
            mainWindow?.webContents.send('menu-find');
          },
        },
        {
          label: 'Replace',
          accelerator: 'CmdOrCtrl+H',
          click: () => {
            mainWindow?.webContents.send('menu-replace');
          },
        },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC Handlers
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile'],
    filters: [
      { name: 'Text Files', extensions: ['txt', 'js', 'ts', 'tsx', 'jsx', 'json', 'html', 'css', 'py', 'md'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    const content = fs.readFileSync(filePath, 'utf-8');
    return {
      filePath,
      fileName: path.basename(filePath),
      content,
    };
  }
  return null;
});

ipcMain.handle('save-file-dialog', async (event, defaultPath?: string) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath,
    filters: [
      { name: 'Text Files', extensions: ['txt'] },
      { name: 'JavaScript', extensions: ['js'] },
      { name: 'TypeScript', extensions: ['ts'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (!result.canceled && result.filePath) {
    return result.filePath;
  }
  return null;
});

ipcMain.handle('save-file', async (event, filePath: string, content: string) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('read-file', async (event, filePath: string) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { success: true, content };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

// Backup unsaved changes
const backupDir = path.join(os.tmpdir(), 'notepad-pro-backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

ipcMain.handle('save-backup', async (event, tabId: string, fileName: string, content: string) => {
  try {
    const backupPath = path.join(backupDir, `${tabId}-${fileName}.bak`);
    fs.writeFileSync(backupPath, content, 'utf-8');
    return { success: true, backupPath };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('list-backups', async () => {
  try {
    const files = fs.readdirSync(backupDir);
    const backups = files.map((file) => {
      const filePath = path.join(backupDir, file);
      const stats = fs.statSync(filePath);
      return {
        fileName: file,
        filePath,
        modified: stats.mtime,
      };
    });
    return { success: true, backups };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-backup', async (event, backupPath: string) => {
  try {
    fs.unlinkSync(backupPath);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

// Recent files management
const recentFilesPath = path.join(app.getPath('userData'), 'recent-files.json');
let recentFiles: string[] = [];

try {
  if (fs.existsSync(recentFilesPath)) {
    recentFiles = JSON.parse(fs.readFileSync(recentFilesPath, 'utf-8'));
  }
} catch (error) {
  console.error('Failed to load recent files:', error);
}

ipcMain.handle('add-recent-file', async (event, filePath: string) => {
  try {
    // Remove if already exists
    recentFiles = recentFiles.filter((f) => f !== filePath);
    // Add to beginning
    recentFiles.unshift(filePath);
    // Keep only last 10
    recentFiles = recentFiles.slice(0, 10);
    // Save
    fs.writeFileSync(recentFilesPath, JSON.stringify(recentFiles), 'utf-8');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-recent-files', async () => {
  return { success: true, files: recentFiles };
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
