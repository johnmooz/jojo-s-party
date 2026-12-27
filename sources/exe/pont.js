const { contextBridge, ipcRenderer: i } = require('electron');
contextBridge.exposeInMainWorld('pont', { lire: () => i.invoke('lire'), ecrire: s => i.send('ecrire', s), pleinEcran: p => i.send('plein', p), quitter: () => i.send('quitter') });
