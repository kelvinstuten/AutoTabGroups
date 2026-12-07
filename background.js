import { findGroup, getGroups } from './rules.js';

// Run grouping one at a time so two tabs loading at once don't create duplicate groups.
let queue = Promise.resolve();
const enqueue = (task) => (queue = queue.then(task).catch(console.error));

async function sortTab(tab, groups) {
  if (tab.pinned || !tab.url) return;
  const rule = findGroup(groups, tab.url);
  if (!rule) return;

  const [group] = await chrome.tabGroups.query({ windowId: tab.windowId, title: rule.name });
  if (group?.id === tab.groupId) return;

  const groupId = await chrome.tabs.group({
    tabIds: tab.id,
    ...(group ? { groupId: group.id } : { createProperties: { windowId: tab.windowId } }),
  });
  if (!group) await chrome.tabGroups.update(groupId, { title: rule.name, color: rule.color });
}

async function sortAllTabs() {
  const groups = await getGroups();
  for (const tab of await chrome.tabs.query({ windowType: 'normal' })) {
    await sortTab(tab, groups).catch(console.error);
  }
}

chrome.runtime.onInstalled.addListener(() => enqueue(sortAllTabs));
chrome.runtime.onStartup.addListener(() => enqueue(sortAllTabs));
chrome.storage.onChanged.addListener(() => enqueue(sortAllTabs));
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

chrome.tabs.onUpdated.addListener((_id, change, tab) => {
  if (change.url) enqueue(async () => sortTab(tab, await getGroups()));
});
