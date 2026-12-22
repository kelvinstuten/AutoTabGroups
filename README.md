# Auto Tab Groups browser extension

![Auto Tab Groups](store/promo-marquee-1400x560.png)

**Never sort a tab by hand again.** Auto Tab Groups puts every tab into the right group the moment it opens, based on the website. Set it up once and your tab bar stays tidy. Works in Chrome, Brave and Edge.

Part of a small set of browser tools that run locally. No account. No server. No tracking.

<a href="https://chromewebstore.google.com/detail/auto-tab-groups/iofemicojgilacoihakcpeiakpanhdfl"><img src="store/chrome-web-store-badge.png" width="280" alt="Available in the Chrome Web Store"></a>

- **The settings page** opens after installing, and when you click the icon. Add a group, give it a name and a color, and list the domains that belong in it: one per line, or separated by commas or spaces.
- **Open a tab** on one of those domains and it lands in its group. If the group doesn't exist yet in that window, it is created.
- **Subdomains match too**: `example.com` also catches `mail.example.com`. Pasting a full URL works; it is cleaned up to the domain, without `www.`.
- **The most specific domain wins**: put `example.com` in one group and `mail.example.com` in another, and each tab goes to the right one. If the same domain is in two groups, the top one wins and the settings page warns you.
- **Save** regroups all open tabs right away.
- **Change a group's color in the tab bar** and the settings follow, so the color stays the same in every window.
- **Left alone**: pinned tabs and tabs that don't match any group. Tabs in a group that isn't in your settings stay there too, whether you made it or another tool did (an AI assistant, for example). A tab you ungroup stays loose until it loads another page on a listed domain, you save changed domains, or the browser restarts.
- **Groups are found by name, per window.** Close or ungroup one and it comes back the next time a matching tab loads a page. Rename a group in the settings, not in the tab bar, or a new one with the old name appears.

## Screenshots

<p>
  <img src="store/screenshot-1-before-after.png" width="100%" alt="A cluttered tab bar before, and the same tabs sorted into groups after">
  <img src="store/screenshot-3-settings.png" width="49%" alt="Settings page, light theme">
  <img src="store/screenshot-4-dark.png" width="49%" alt="Settings page, dark theme">
</p>

The images in `store/` are the Chrome Web Store graphics; the listing texts are in [STORE.md](STORE.md), the privacy policy in [PRIVACY.md](PRIVACY.md).

## Install

Get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/auto-tab-groups/iofemicojgilacoihakcpeiakpanhdfl). It works in Chrome, Brave, Edge and other Chromium browsers. Pin the orange folder icon to the toolbar and click it to add your first group.

It asks to read your tabs: it needs the URL of each tab to match it against your domains. Nothing leaves your browser.

<details>
<summary>Install from source (developer mode)</summary>

1. Open `brave://extensions` (or `chrome://extensions`) and turn on **Developer mode**.
2. **Load unpacked** → choose this folder.
3. Pin the orange folder icon to the toolbar.

</details>

## Your data

- Your groups are stored with the browser's extension sync (`chrome.storage.sync`), so they follow you to other computers signed in to the same browser account.
- In Brave this depends on Brave Sync; check it with two installs if you rely on it.
- **Seeing the same group twice below the address bar?** Those are the browser's own *saved* tab groups: it keeps a group after you close it. Extensions can't see or clean those up. Right-click the extra one to delete it, or hide tab groups by right-clicking the bookmarks bar.
- **Removing the extension deletes your groups.** Reinstalling starts empty.

## Code

```
manifest.json   permissions: tabs, tabGroups, storage; its security policy blocks all network requests
background.js   the service worker: listens for tab changes and moves tabs into their group
rules.js        shared logic: reading the groups from storage, cleaning up domains, matching a URL
options.html    the settings page (markup and styles)
options.js      draws the groups, reads them back and saves them
icons/          logo.svg is the logo; icon-16/32/48/128.png are exported from it for the toolbar
store/          Chrome Web Store graphics and the README badge (not in the zip); texts in STORE.md, privacy policy in PRIVACY.md
test/           node --test test/*.test.js
LICENSE         source-available, all rights reserved; contributions through pull requests
```

How it fits together: the settings page only writes the groups to storage. The background worker listens to that and re-sorts the open tabs, and to `chrome.tabs.onUpdated` for each new page. When a tab group itself changes it only syncs the color and merges groups with the same name in one window; it never re-sorts tabs then, so renaming or ungrouping by hand is respected. Everything runs one task at a time, so two tabs loading together never create the same group twice.

## Tests

```bash
node --test test/*.test.js
```

No packages needed. They run the background worker against a small fake of the browser's tab, group and storage APIs.

## License

Source-available, all rights reserved. You can use Auto Tab Groups and contribute through pull requests; you can't reuse or redistribute its code. See [LICENSE](LICENSE).
