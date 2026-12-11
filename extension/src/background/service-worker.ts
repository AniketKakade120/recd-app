import { refreshSession, getValidAccessToken } from '../lib/auth';

console.log('[Rec\'d Club Companion] Background service worker initialized.');

// Setup token refresh alarm on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create('recd_token_refresh', {
    periodInMinutes: 25,
  });
  console.log('[Rec\'d Club Companion] Scheduled token refresh alarm.');
});

// Alarm handler
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'recd_token_refresh') {
    try {
      const refreshed = await refreshSession();
      if (refreshed) {
        console.log('[Rec\'d Club Companion] Token refreshed successfully via alarm.');
      }
    } catch (err) {
      console.warn('[Rec\'d Club Companion] Token refresh error:', err);
    }
  }
});

// Message listener for popup requests
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'RECD_GET_ACTIVE_TAB_INFO') {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const activeTab = tabs[0];
      if (!activeTab || !activeTab.id || !activeTab.url) {
        sendResponse({ success: false, error: 'No active tab found' });
        return;
      }

      // Check if restricted browser internal URL
      if (
        activeTab.url.startsWith('chrome://') ||
        activeTab.url.startsWith('chrome-extension://') ||
        activeTab.url.startsWith('edge://') ||
        activeTab.url.startsWith('about:')
      ) {
        sendResponse({
          success: true,
          restricted: true,
          url: activeTab.url,
          title: activeTab.title,
        });
        return;
      }

      try {
        // Try messaging the content script first
        chrome.tabs.sendMessage(activeTab.id, { type: 'RECD_DETECT_PAGE' }, async (response) => {
          if (chrome.runtime.lastError || !response) {
            // Content script not yet injected into this tab; inject it dynamically
            try {
              await chrome.scripting.executeScript({
                target: { tabId: activeTab.id! },
                files: ['content.js'],
              });

              // Retry message after dynamic injection
              chrome.tabs.sendMessage(activeTab.id!, { type: 'RECD_DETECT_PAGE' }, (retryRes) => {
                sendResponse({
                  success: true,
                  tab: { id: activeTab.id, url: activeTab.url, title: activeTab.title },
                  detection: retryRes?.data || null,
                });
              });
            } catch (injectErr: any) {
              sendResponse({
                success: true,
                tab: { id: activeTab.id, url: activeTab.url, title: activeTab.title },
                detection: null,
                injectError: injectErr?.message,
              });
            }
          } else {
            sendResponse({
              success: true,
              tab: { id: activeTab.id, url: activeTab.url, title: activeTab.title },
              detection: response.data || null,
            });
          }
        });
      } catch (err: any) {
        sendResponse({ success: false, error: err.message });
      }
    });

    return true; // Keep message port open for async sendResponse
  }
});
