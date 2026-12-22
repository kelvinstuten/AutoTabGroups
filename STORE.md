# Chrome Web Store listing

Copy-paste texts for the Developer Dashboard. Upload `dist/AutoTabGroups-<version>.zip` (the extension files only: manifest.json, background.js, rules.js, options.html, options.js, icons/).

## Store listing

**Title:** Auto Tab Groups – Sort Tabs by Website (taken from `manifest.json`)

**Summary** (from `manifest.json`, max 132 characters): Tabs sort themselves into groups by website. Set it up once, and your tab bar stays tidy. Runs locally, no account, no tracking.

**Category:** Productivity → Tools

**Language:** English

**Description:**

```
40 tabs open and no idea where your work went?

Auto Tab Groups sorts every tab into the right group the moment it opens. Work in one group, shopping in another, the news in a third. You set it up once and never drag a tab again.

WHY IT HELPS
• Find a tab by its group, not by squinting at 40 tiny icons
• Collapse what you're not using and focus on what you are
• Your tab bar stays tidy without you thinking about it

SET UP IN A MINUTE
1. Click the icon and add a group, for example "Work"
2. Pick a color and list the websites that belong in it
3. Done. Open tabs are sorted right away, new ones as they open

SMART, NOT FUSSY
• Subdomains match too: example.com also catches mail.example.com
• Paste a full URL; it's cleaned up to the website
• The most specific website wins: mail.example.com can have its own group next to example.com
• A warning shows if the same website is in two groups
• Change a group's color in the tab bar and the settings follow
• Pinned tabs and tabs that don't match are left alone
• Tabs in your own groups, or in an AI assistant's group, stay where they are
• Your groups sync across devices with browser sync

LOCAL BY DESIGN
No account. No server. No tracking. Auto Tab Groups doesn't collect or send any data; everything runs in your own browser.

Works in Chrome, Brave, Edge and other Chromium browsers.
```

**Graphics:**
- Store icon: `icons/icon-128.png`
- Screenshots, in this order: `store/screenshot-1-before-after.png`, `store/screenshot-2-groups.png`, `store/screenshot-3-settings.png`, `store/screenshot-4-dark.png`
- Small promo tile: `store/promo-small-440x280.png`
- Marquee promo tile: `store/promo-marquee-1400x560.png`

## Privacy practices

**Single purpose:**

```
Automatically moves tabs into user-defined tab groups based on the tab's domain.
```

**Permission justification — tabs:**

```
Needed to read the URL of each tab so it can be matched against the user's domain rules. URLs are only compared locally and are never stored or sent anywhere.
```

**Permission justification — tabGroups:**

```
Needed to create tab groups, set their name and color, move matching tabs into them, and notice when the user changes a group's color.
```

**Permission justification — storage:**

```
Stores the user's group settings (names, colors and domains) with chrome.storage.sync so they persist and sync across the user's own browsers.
```

**Remote code:** No, I am not using remote code.

**Data usage:** tick none of the data types. Tick all three certifications (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://github.com/kelvinstuten/AutoTabGroups/blob/main/PRIVACY.md

## Test instructions (optional)

```
No account or login needed.
1. The settings page opens in a tab after installing. Later, click the Auto Tab Groups icon (orange folder) to open it.
2. Press + New group, name it Test, pick a color and add the domain example.com. Press Save.
3. Open https://example.com in a new tab. It moves into a tab group named Test.
4. Open https://www.example.com as well; it joins the same group (subdomains match).
```

## Distribution

- **Payments:** Free
- **Visibility:** Public (or Unlisted to share by link only)
- **Regions:** All regions
