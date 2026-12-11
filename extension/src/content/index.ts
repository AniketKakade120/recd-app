import { detectCurrentPageTitle } from './detector';

// Listen for on-demand detection requests from extension popup or background worker
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'RECD_DETECT_PAGE') {
    const result = detectCurrentPageTitle();
    sendResponse({ success: true, data: result });
    return true; // Keep message channel open for async response
  }
});
