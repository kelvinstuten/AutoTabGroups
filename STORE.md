# Chrome Web Store listing

Copy-paste texts for the Chrome Web Store Developer Dashboard. Images are in `store/`.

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
• Add the domains that belong in it, one per line
• Every tab you open on one of those domains lands in that group automatically

FEATURES
• Subdomains match too: example.com also catches mail.example.com
• Paste full URLs; they are cleaned up to the domain
• Open tabs are sorted as soon as you save
• Pinned tabs and tabs that don't match are left alone
• Groups are per window and are recreated when needed
• Your settings sync across devices with browser sync

PRIVACY
Auto Tab Groups doesn't collect or send any data. Everything runs locally in your browser.

Works in Chrome, Brave, Edge and other Chromium-based browsers.
```

**Graphics:**
- Store icon: `icons/icon128.png`
- Screenshots: `store/screenshot-hero.png`, `store/screenshot-settings-light.png`, `store/screenshot-settings-dark.png`
- Small promo tile: `store/promo-small.png`
- Marquee promo tile: `store/promo-marquee.png`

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
Needed to create tab groups, set their name and color, and move matching tabs into them.
```

**Permission justification — storage:**

```
Stores the user's group settings (names, colors and domains) with chrome.storage.sync so they persist and sync across the user's own browsers.
```

**Remote code:** No, I am not using remote code.

**Data usage:** tick none of the data types. Tick all three certifications (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://github.com/kelvinstuten/AutoTabGroups/blob/main/PRIVACY.md

## Distribution

- **Payments:** Free
- **Visibility:** Public (or Unlisted to share by link only)
- **Regions:** All regions
