# Thoeurn Chanthat — DevOps Portfolio

Dark/light, animated, static portfolio. No build step: plain HTML, CSS and JavaScript.

## Structure
```
index.html          page layout and text sections
css/style.css       all styles and theme colors (see :root variables)
js/config.js        name, GitHub, email, domain, photo, typing words
js/icons.js         single-color tech logos, LOGO_FILES overrides, fallback badges
js/logos.js         full-color official logos (AWS, Playwright, VPC, Load Balancing)
js/data.js          tech stack categories, projects, experience timeline
js/main.js          animations, theme toggle, terminal
assets/             me.jpg (your photo)
assets/certs/       certificate images and combined PDF
assets/logos/       your own logo files (see LOGO_FILES in js/icons.js)
.github/workflows/  auto-deploy to GitHub Pages
```

## Run locally
```
python3 -m http.server 8000   # then open http://localhost:8000
```

## Customize
- Basics: `js/config.js`. Add your photo as `assets/me.jpg`.
- Colors: change `--c1` to `--c5` in `css/style.css`.
- Projects, stack, timeline, certificates: `js/data.js`.
- Certificates: add images to `assets/certs/` and edit the `certs` list in `js/data.js`.
- Headline and About text: `index.html`.

## HR PDF exports

The hero and contact sections open [the portfolio reading page](portfolio.html) in a new tab, without a download button or embedded PDF frame. It has a responsive editorial layout, portrait, project technology diagrams, skills, timeline, architecture and full-size certificate dialogs. Its content comes from `js/config.js` and `js/data.js`; styling and interactions live in `css/portfolio.css` and `js/portfolio.js`. The separate [PDF export](assets/Thoeurn-Chanthat-Portfolio.pdf) remains available as a file but is not linked from this reading page. The main website's certificate section still links to [the certificate-only PDF](assets/certs/certificates.pdf).

After changing profile text, data or certificate images, rebuild both files:

```sh
python3 scripts/export-pdf.py
```

Requires Node.js and Python with Pillow. The exporter reads `js/config.js`, `js/data.js` and `index.html`. Certificate images must be RGB and upright; the cards preserve their full landscape proportions without cropping.

## Deploy (GitHub Pages)
```
git init && git add . && git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/ChanthatThoeurn/portfolio.git
git push -u origin main
```
Then in the repo: Settings → Pages → Source: **GitHub Actions**.
