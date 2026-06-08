import { contextBridge } from "electron";

contextBridge.exposeInMainWorld("mynoteDesktop", {
  platform: process.platform
});
