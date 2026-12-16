# html5_sample

A simple HTML starter template with no dependencies and no build step. It has a mobile-first responsive layout, a header whose menu turns into an accessible slide-in drawer when its links don't fit, and a footer.

## Getting started

Copy the repo and open `index.html` in a browser. Links behave best when the folder is served by a static server, for example:

```sh
npx serve .
# or
python -m http.server
```

## Building for deployment (optional)

The source files work as-is. To produce a smaller copy for deployment, run (requires Node 18+, no packages to install):

```sh
npm run build
# or
node build.mjs
```

This writes a minified copy of the site to `dist/`, which git ignores, and replaces anything already there. Stylesheets linked from the HTML are combined into one `css/styles.css`. The JS step only removes comments and indentation; it isn't a real minifier, so avoid multi-line template literals. Upload the contents of `dist/` to your host.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `css/base.css` | Design tokens (custom properties), reset, layout and components |
| `css/utilities.css` | A few helper classes: `.visually-hidden`, `.flow`, `.text-left`, `.text-center`, `.text-right` |
| `js/main.js` | Breakpoint helper, site menu behaviour, footer year |
| `favicon.svg` | Placeholder icon |
| `build.mjs` | Optional build script that writes a minified copy to `dist/` |

## Breakpoints

The CSS is mobile-first and uses `min-width` media queries.

| Name | Range | Notes |
| --- | --- | --- |
| phone | 0 – 767px | Fluid width |
| tablet | 768 – 989px | Wider gutters |
| desktop | 990 – 1279px | |
| wide | 1280px + | Content caps at `--container` (1220px) |

The values live in two places, which must match: the media queries in `css/base.css` and `BREAKPOINTS` in `js/main.js`.

In JavaScript:

```js
site.breakpoint;              // "phone" | "tablet" | "desktop" | "wide"
site.isAtLeast('desktop');    // true / false
site.onBreakpointChange((current, previous) => { /* ... */ });
```

## Customising

- Colours, fonts, spacing and container width are custom properties at the top of `css/base.css`. Each colour is a `light-dark(light, dark)` pair, so it follows the visitor's light or dark mode. The `theme-color` meta tags in `index.html` should match `--color-header-bg`.
- The header menu has no fixed breakpoint. `js/main.js` shows the links inline when they fit on one row and collapses them into a drawer when they don't, so adding links or longer labels moves the switch point automatically.
- The drawer is a [popover](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) that slides in from the right. It closes with a swipe, a tap outside, Escape or its close button, makes the rest of the page inert while open, and returns focus to the menu button. Without JavaScript or Popover support the links stay inline at every size.
- Animations are turned off for visitors who set `prefers-reduced-motion`.
