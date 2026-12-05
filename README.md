# Vesper

A Jellyfin theme in the Nothing design language. Pure black, dot-matrix type, one red accent.

- Doto dot-matrix headings, each closed by a red dot
- Space Mono labels for everything small
- Widget tiles: `#151515` cards with hairline borders
- Black dot-grid background with a slowly breathing red glow
- "Who's watching" profile picker, with a logo intro that opens into the page while users load
- Works with Jellyfin's own dashboard (MUI colours included)

Made for Jellyfin 10.11.

## Install

**Dashboard → General → Branding → Custom CSS**, paste:

```css
@import url('https://cdn.jsdelivr.net/gh/greenythebeany/vesper@main/vesper.css');
```

Save, sign out and reload with **Ctrl+F5**.

Pin a release instead of `main` if you don't want updates to arrive on their own:

```css
@import url('https://cdn.jsdelivr.net/gh/greenythebeany/vesper@v2.0.22/vesper.css');
```

## Profiles without passwords

The profile picker signs a user in with one click when that user has no password.

1. **Users → (user) → Profile**: turn off *Hide this user from login screens*.
2. **Password**: reset it, leave it empty.
3. If the server is reachable from the internet, turn off *Allow remote connections to this server* for that user, or reach the server only through a VPN.

Jellyfin does not allow an administrator without a password. Keep a separate, hidden admin account and sign in to it with the **+** tile.

## Customise

Put any of these **after** the `@import` line.

### Text

Vesper's own texts follow the language Jellyfin is set to. English, Slovak, Czech, German, Spanish, French, Italian, Polish, Portuguese, Dutch, Hungarian, Ukrainian, Russian, Swedish, Danish, Norwegian, Finnish, Romanian, Turkish, Japanese, Korean and Chinese are built in. To use your own wording:

```css
:root {
  --vesper-name: "Vesper";
  --vesper-login-title: "Who's watching";
  --vesper-login-add: "Other account";
  --vesper-login-admin: "Sign in as administrator";
}
```

### Accent colour

```css
:root {
  --vesper-accent: #d71921;
  --vesper-accent-hover: #ff2e36;
}
```

### Profile order

Jellyfin lists profiles alphabetically. To set your own order, use each user's exact name:

```css
#loginPage #divUsers .card:has([data-username="Alex"])  { order: 1; }
#loginPage #divUsers .card:has([data-username="Sam"])   { order: 2; }
#loginPage #divUsers .card:has([data-username="Kids"])  { order: 3; }
```

Profiles not listed go after them.

### Bring back Quick Connect and Forgot password

```css
#loginPage .btnQuick,
#loginPage .btnForgotPassword {
  display: block !important;
}
```

### No intro

```css
#loginPage::before,
#loginPage::after {
  display: none !important;
}
```

### Still background

```css
.backgroundContainer::before,
.backgroundContainer::after {
  animation: none !important;
}
```

## Compatibility

Tested with Intro Skipper, Bookshelf and JavaScript Injector. Remove any other theme's `@import` first: two themes fight over the same elements.

Custom CSS only applies to the web client and apps built on it (desktop, Android, iOS web views). Android TV, Swiftfin and other native apps ignore it.

## License

MIT
