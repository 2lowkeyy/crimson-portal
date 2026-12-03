/**
 * Service Worker for Crimson Portal — Probus Bridge
 * - Receives authenticated student records extracted from https://academydb.icda.edu.do
 * - Forwards payload to crimson-academics (POST /api/probus/sync -> CALL sp_probus_sync)
 * - Delivers normalized record to http://localhost:3000 via chrome.storage.local
 * - Focuses the portal tab and closes the temporary Probus sign-in window
 */

const SYNC_ENDPOINTS = [
  'http://localhost:8080/api/probus/sync',
  'http://localhost:8082/api/probus/sync'
];

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'PROBUS_SYNC_COMPLETE') {
    (async () => {
      let syncedResult = null;

      for (const endpoint of SYNC_ENDPOINTS) {
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(message.payload)
          });

          if (response.ok) {
            syncedResult = await response.json();
            break;
          }
        } catch {
          // Proceed with direct extension payload if local Spring service is offline
        }
      }

      const finalData = syncedResult || {
        synced: true,
        syncVersion: Date.now(),
        perfil: message.payload.perfil,
        materias: message.payload.materias || []
      };

      await chrome.storage.local.set({
        probusLoginPending: false,
        probusSyncedEvent: {
          timestamp: Date.now(),
          data: finalData
        }
      });

      try {
        const portalTabs = await chrome.tabs.query({
          url: ['http://localhost:3000/*', 'http://127.0.0.1:3000/*']
        });
        if (portalTabs && portalTabs.length > 0) {
          const targetTab = portalTabs[0];
          await chrome.tabs.update(targetTab.id, { active: true });
          if (targetTab.windowId) {
            await chrome.windows.update(targetTab.windowId, { focused: true });
          }
        } else {
          await chrome.tabs.create({ url: 'http://localhost:3000/dashboard?synced=true' });
        }
      } catch {
        // ignore tab focus errors
      }

      if (sender && sender.tab && sender.tab.id) {
        setTimeout(() => {
          chrome.tabs.remove(sender.tab.id).catch(() => {});
        }, 250);
      }

      sendResponse({ ok: true, data: finalData });
    })();

    return true;
  }
});
