<img src="icons/icon128.png" width="64" alt="">

# Auto Tab Groups

Brave/Chrome extension that automatically moves tabs into a tab group based on their domain.
It starts with no groups: add your own on the settings page.

![Tabs sorted into Work, Social and News groups](store/screenshot-hero.png)

<table>
  <tr>
    <td><img src="store/screenshot-settings-light.png" alt="Settings page, light mode"></td>
    <td><img src="store/screenshot-settings-dark.png" alt="Settings page, dark mode"></td>
  </tr>
</table>

## Install

1. Open `brave://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select this folder

## Usage

- Click the extension icon to manage groups (name, color, domains).
- A domain also matches its subdomains: `example.com` catches `mail.example.com`.
- After **Save**, all open tabs are regrouped right away.
- Tabs that don't match and pinned tabs are left alone.
- Groups are matched by name per window. If a group is closed or ungrouped, it is recreated the next time a matching tab navigates.
- Settings live in `chrome.storage.sync`, so they sync along when Brave Sync is on.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension definition (MV3) |
| `rules.js` | Storage and domain matching, shared by the rest |
| `background.js` | Listens to tabs and groups them |
| `options.html` / `options.js` | Settings page |
| `icons/` | Extension icon (16–128 px) |
| `store/` | Chrome Web Store screenshots and promo tile |

After changing the code, click the reload icon for the extension in `brave://extensions`.
