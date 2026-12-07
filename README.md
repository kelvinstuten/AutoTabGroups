# Auto Tab Groups browser extension

![Auto Tab Groups](store/promo-marquee.png)

Sort your tabs into tab groups automatically, by domain. Everything runs in your own browser: no server, no account, no tracking. Works in Chrome, Brave and Edge.

- **Click the icon** to open the settings page. Add a group, give it a name and a color, and list the domains that belong in it.
- **Open a tab** on one of those domains and it lands in its group. If the group doesn't exist yet in that window, it is created.
- **Subdomains match too**: `example.com` also catches `mail.example.com`. Pasting a full URL works; it is cleaned up to the domain.
- **Save** regroups all open tabs right away.
- **Left alone**: pinned tabs and tabs that don't match any group.
- **Groups are found by name, per window.** Close or ungroup one and it comes back the next time a matching tab loads a page. Rename a group in the settings, not in the tab bar, or a new one with the old name appears.

## Screenshots

<p>
  <img src="store/screenshot-hero.png" width="100%" alt="Tabs sorted into Work, Social and News groups">
  <img src="store/screenshot-settings-light.png" width="49%" alt="Settings page, light theme">
  <img src="store/screenshot-settings-dark.png" width="49%" alt="Settings page, dark theme">
</p>

The images in `store/` are the Chrome Web Store graphics; the listing texts are in [STORE.md](STORE.md), the privacy policy in [PRIVACY.md](PRIVACY.md).

## Install (developer mode)

1. Open `brave://extensions` (or `chrome://extensions`) and turn on **Developer mode**.
2. **Load unpacked** → choose this folder.
3. Pin the orange folder icon to the toolbar.

It asks to read your tabs: it needs the URL of each tab to match it against your domains. Nothing leaves your browser.

## Your data

- Your groups are stored with the browser's extension sync (`chrome.storage.sync`), so they follow you to other computers signed in to the same browser account.
- In Brave this depends on Brave Sync; check it with two installs if you rely on it.
- **Removing the extension deletes your groups.** Reinstalling starts empty.

## Code

```
manifest.json   permissions: tabs, tabGroups, storage
background.js   the service worker: listens for tab changes and moves tabs into their group
rules.js        shared logic: reading the groups from storage, cleaning up domains, matching a URL
options.html    the settings page (markup and styles)
options.js      draws the groups, reads them back and saves them
icons/          toolbar and store icons, 16–128 px
store/          Chrome Web Store graphics (not in the zip); the *.html files are the sources of the promo images
```

How it fits together: the settings page only writes the groups to storage. The background worker listens to `chrome.storage.onChanged` and regroups every open tab, and to `chrome.tabs.onUpdated` for each new page. Grouping runs one tab at a time, so two tabs loading together never create the same group twice.

## Build the store zip

Built from the last commit into `dist/` (ignored by git), named after the version in `manifest.json`:

```bash
mkdir -p dist && git archive --format=zip -o "dist/AutoTabGroups-$(node -p 'require("./manifest.json").version').zip" HEAD manifest.json background.js rules.js options.html options.js icons
```

Raise `version` in `manifest.json` and commit before building an update. After changing the code locally, click the reload icon for the extension in `brave://extensions`.
