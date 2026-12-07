# Store assets

Images for the Chrome Web Store listing. Not part of the extension zip.

| File | Size | Use |
| --- | --- | --- |
| `screenshot-hero.png` | 1280×800 | Screenshot 1 (from `hero.html`) |
| `screenshot-settings-light.png` | 1280×800 | Screenshot 2 (settings page, sample groups) |
| `screenshot-settings-dark.png` | 1280×800 | Screenshot 3 (settings page, dark mode) |
| `promo-small.png` | 440×280 | Small promo tile (from `promo-small.html`) |
| `promo-marquee.png` | 1400×560 | Marquee promo tile and README banner (from `promo-marquee.html`) |

To re-render an HTML source, run this from the project root:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --allow-file-access-from-files --window-size=1280,800 --screenshot="$PWD/store/screenshot-hero.png" "file://$PWD/store/hero.html"
```

The settings screenshots are taken from `options.html` with sample groups filled in.
