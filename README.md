# Gandhi Colour Lab

[Visit the website](https://gandhicolourlab.com/) · [Browse the work](https://gandhicolourlab.com/work) · [Download the brochure](https://gandhicolourlab.com/gandhi-colour-lab-brochure.pdf)

Gandhi Colour Lab opened in 1998 in Phaltan, Maharashtra. Swidin Ramanlal Gandhi, founder and CEO, and Ramanlal Jivraj Gandhi, co-founder and CFO, lead a team that makes photographic prints, shop signs, industrial displays and custom objects.

The portfolio includes 19 project stories. Visitors can see an entrance pylon for Tube Investments of India, RKC roadside panels, hand-painted Warkari figures and a wall tracing the history of a Cummins facility. Gandhi Colour Lab is a direct vendor to Jakson and Tube Investments of India. Cummins assignments come through its vendors.

The homepage lets visitors separate and recombine the four printing inks in a kingfisher illustration. Three other interactive studies explore folded paper, and a 20-second workshop film shows printing, cutting and finished work. The site supports reduced motion, keyboard navigation, touch gestures and a fallback for browsers without WebGL.

## Services

| Service | Work available |
| --- | --- |
| Photography and fine art | Restoration, portraits, photographic prints, canvas and framing |
| Commercial printing | Visiting cards, brochures, stationery, invitations and stamps |
| Signage and graphics | Shopfronts, nameplates, reflective vinyl, wayfinding and factory displays |
| Technical printing and scanning | Drawings, plans, engineering prints and maps |
| CNC and laser work | Routed wood, cut acrylic, engraving and marking |
| Personalised merchandise | Printed mugs, T-shirts, gifts and branded merchandise |
| 3D printing | Individual miniatures, display models, surface finishing and hand painting |
| AI and workflow automation | Enquiry follow-up, document processing and tasks from meeting notes. The examples demonstrate possible workflows for prospective clients. |

The [enquiry page](https://gandhicolourlab.com/contact) prepares a message locally for review. The visitor chooses whether to open WhatsApp or their email app and send it. The site has no form backend, tracking script or customer database.

**Studio contact**<br>
Shree Complex, Narali Baug, Phaltan, Satara, Maharashtra 415523<br>
[+91 86864 67575](tel:+918686467575) · [gclphaltan@gmail.com](mailto:gclphaltan@gmail.com)

## Run locally

Use Node.js 22 or 24 and Git. The build uses built-in Node modules and the assets included here.

```sh
git clone https://github.com/Dhaval437/Gandhi-colour-lab-website.git
cd Gandhi-colour-lab-website
node build-pages.mjs
node preview.mjs
```

Open [the local website](http://127.0.0.1:4195/) and use Ctrl+C to stop the server. The preview serves extensionless routes, security headers, a custom 404 page and video byte ranges. Regenerate the build after edits. Restart the server after a header or script change so it picks up the new integrity hashes.

## Editing guide

| Area | Source |
| --- | --- |
| Shared navigation, photographs and footer | [Layout](tools/layout.mjs) |
| Homepage and interactive art | [Home](tools/home.mjs), [printing inks](dist/press.js), [paper geometry](dist/sculpture.js) and [motion controls](dist/motion.js) |
| Services, portfolio and enquiries | [Studio and service information](tools/content.mjs), [inside pages](tools/pages.mjs), [project data](tools/work.json), [gallery and project templates](tools/portfolio.mjs) |
| Process chapters and timeline | [Story templates](tools/stories.mjs) and [interactions](dist/stories.js) |
| Search metadata, share cards and security | [Public page settings](tools/public.mjs) and [build](build.mjs) |
| Images, video and type | [Public asset list](tools/assets.json), [image dimensions](tools/dimensions.json), [media](dist/media/), [artwork](dist/art/) and [fonts](dist/fonts/) |

Edit the templates and source assets. The build writes HTML, crawler files and `_headers` in `dist/` and exports the approved public files to `pages-dist/`. Register new photos in the asset list and record their dimensions. The icon sources in `dist/icons/` are embedded as SVG when the templates render. Font and icon licences are stored with their respective files.

## Check a release

Run these commands in the repository root. The audit uses Python 3.10 or later. On macOS and Linux, use `python3` in place of `py`.

```sh
node build-pages.mjs
node checks/motion.cjs
py checks/verify.py
node preview.mjs 4195 --review --whole-video
```

Open [layout and interaction checks](http://127.0.0.1:4195/qa.html) and [motion checks](http://127.0.0.1:4195/qa.html?motion) one at a time. The checks exercise the gallery, service search, studio film, print controls, project links and a sample enquiry without sending a message. The `--whole-video` flag simulates a server that responds with a full MP4 even when the browser asks for part of it. The studio player shares one verified in-memory copy between the preview and chapter controls. The review routes are available only on the local server with `--review`.

## Publish

The production site uses the existing `gandhi-colour-lab` Cloudflare Pages project with Direct Upload. A GitHub push saves the source. Publishing is a separate step.

1. Build and check the release. Commit the source, generated pages and public assets together.
2. Upload the **contents** of `pages-dist/` to Production. For ZIP uploads, keep `index.html` and `_headers` at the root. Keep the source tree and local tests out of the upload.
3. Verify [the homepage](https://gandhicolourlab.com/), [the gallery](https://gandhicolourlab.com/work), [contact](https://gandhicolourlab.com/contact), [favicon](https://gandhicolourlab.com/favicon-96.png), [robots.txt](https://gandhicolourlab.com/robots.txt) and [sitemap](https://gandhicolourlab.com/sitemap.xml). Check both the root and www domains.
4. If a release fails, restore the preceding successful production deployment in Cloudflare Pages.

The site serves its own scripts, fonts and media. The build derives versioned URLs, integrity hashes and the script policy from the same files. Avoid modifying assets inside the finished export.

© Gandhi Colour Lab. Third-party fonts and icons retain their respective licences.
