/**
 * Content bridge injected into http://localhost:3000/*
 * Relays Probus authentication state and synchronized student data to the React application.
 */

(function () {
  'use strict';

  window.addEventListener('message', (event) => {
    if (event.source !== window || !event.data) return;

    if (event.data.type === 'PROBUS_LOGIN_STARTED') {
      chrome.storage.local.set({
        probusLoginPending: true,
        probusLoginRequestedAt: Date.now()
      });
    }

    if (event.data.type === 'PROBUS_LOGIN_CANCELLED') {
      chrome.storage.local.set({
        probusLoginPending: false
      });
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (changes.probusSyncedEvent && changes.probusSyncedEvent.newValue) {
      const evt = changes.probusSyncedEvent.newValue;
      if (evt && evt.data) {
        window.postMessage(
          {
            type: 'PROBUS_SYNC_SUCCESS',
            data: evt.data
          },
          '*'
        );
      }
    }
  });

  const checkInitialSync = () => {
    if (
      window.location.pathname.toLowerCase().includes('dashboard') ||
      window.location.search.toLowerCase().includes('synced=true')
    ) {
      chrome.storage.local.get(['probusSyncedEvent'], (res) => {
        if (res && res.probusSyncedEvent && res.probusSyncedEvent.data) {
          window.postMessage(
            {
              type: 'PROBUS_SYNC_SUCCESS',
              data: res.probusSyncedEvent.data
            },
            '*'
          );
        }
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkInitialSync);
  } else {
    checkInitialSync();
  }
})();
