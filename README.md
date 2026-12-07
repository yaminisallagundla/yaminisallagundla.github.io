# yaminisallagundla.github.io

Personal site of **Yamini Sallagundla**, Product Manager at Accelerate People.

Live: https://yaminisallagundla.github.io

## Stack

Plain HTML, CSS and JavaScript with no build step and no dependencies. Deployed to GitHub Pages
by `.github/workflows/static.yml` on every push to `master`.

```
index.html              page markup and content
404.html                custom not-found page
assets/css/style.css    design tokens, layout, light/dark themes, motion
assets/js/main.js       interactions (board animation, roadmap scroll, theme, etc.)
assets/img/logo.svg     logo, also used as the favicon
assets/img/og.png       social share preview (1200×630)
```

## Editing content

All copy lives in `index.html`. To add a career milestone, copy an `<li class="ms">` block inside
`.roadmap__list`; the horizontal scroll length adjusts itself.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```
