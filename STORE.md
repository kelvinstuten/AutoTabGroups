# Chrome Web Store listing

Copy-paste texts for the Developer Dashboard. Upload `dist/AutoTabGroups-<version>.zip` (the extension files only: manifest.json, background.js, rules.js, options.html, options.js, icons/).

## Store listing

**Title:** Auto Tab Groups (taken from `manifest.json`)

**Summary** (from `manifest.json`): Automatically moves tabs into tab groups based on their domain.

**Category:** Productivity → Tools

**Language:** English

**Description:**

```
Auto Tab Groups keeps your tab bar tidy by sorting tabs into tab groups for you.

HOW IT WORKS
• Create a group and give it a name and a color
• Add the domains that belong in it: one per line, or separated by commas or spaces
• Every tab you open on one of those domains lands in that group automatically

FEATURES
• Subdomains match too: example.com also catches mail.example.com
• Paste full URLs; they are cleaned up to the domain
• Open tabs are sorted as soon as you save
• Change a group's color in the tab bar and the settings follow
• Pinned tabs and tabs that don't match are left alone
• Groups are per window and are recreated when needed
• Your settings sync across devices with browser sync

PRIVACY
Auto Tab Groups doesn't collect or send any data. Everything runs locally in your browser.

Works in Chrome, Brave, Edge and other Chromium-based browsers.
```

**Graphics:**
- Store icon: `icons/icon-128.png`
- Screenshots: `store/screenshot-1-groups.png`, `store/screenshot-2-settings.png`, `store/screenshot-3-dark.png`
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
1. Click the Auto Tab Groups icon. The settings page opens in a tab.
2. Press + New group, name it Test, pick a color and add the domain example.com. Press Save.
3. Open https://example.com in a new tab. It moves into a tab group named Test.
4. Open https://www.example.com as well; it joins the same group (subdomains match).
```

## Distribution

- **Payments:** Free
- **Visibility:** Public (or Unlisted to share by link only)
- **Regions:** All regions
