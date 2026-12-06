# Gandhi Colour Lab

Gandhi Colour Lab began as a photographic printing studio in Phaltan, Maharashtra, in 1998. Today the team restores family photographs, produces shopfront and factory signage, fabricates display pieces and takes on custom orders for businesses and local institutions. Swidin Ramanlal Gandhi is the founder and CEO. Ramanlal Jivraj Gandhi is the co-founder and CFO.

The website showcases work such as the TI India entrance signage, the Cummins history wall in Phaltan and RKC roadside panels. Jakson and Tube Investments of India Limited commission the lab directly. Work for Cummins comes through its vendors. Visitors can browse project photographs, search the service directory and prepare a brief to review in WhatsApp before sending. [Download the studio brochure (PDF)](dist/gandhi-colour-lab-brochure.pdf)

## Services

| Service | What you can commission |
| --- | --- |
| Photography and fine art | Photo restoration and retouching, passport photos, Noritsu silver-halide prints, canvas prints and custom framing. |
| Commercial printing | Visiting cards, invitations, brochures, stamps, lamination and UV-protective coatings. |
| Signage and graphics | Shopfront signs, acrylic light boards, nameplates, banners, vehicle graphics, reflective vinyl and workplace displays. |
| Technical printing and scanning | Large-format prints and scans of engineering plans, AutoCAD drawings and maps. |
| CNC and laser work | Routed or carved wood, cut and bent acrylic, laser engraving and fibre-laser marking for metal identification plates. |
| Personalised merchandise | Photo mugs, printed T-shirts, promotional gifts and branded merchandise. |
| 3D printing | Custom miniatures, display models and objects made from a reference or an existing 3D file. |
| AI workflow automation | Businesses can commission workflows for enquiry follow-up, document and form entry, spreadsheet updates, reporting and staff approvals. The site illustrates the service with a meeting note turned into a draft task for review. |

## Run the website locally

You need Git to clone the repository and Python 3 to run the local preview server. The ready-to-serve pages and assets are included in `dist/`, so you can preview the site immediately.

```sh
git clone https://github.com/Dhaval437/Gandhi-colour-lab-website.git
cd Gandhi-colour-lab-website
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

If your system uses a different name for Python 3, replace `python` with `py -3` on Windows or `python3` on macOS and Linux. Open the [local homepage](http://127.0.0.1:8000/) in a browser. Press Ctrl+C in the terminal to stop the server.

## Edit and rebuild

| To change | Edit |
| --- | --- |
| Ribbon Press homepage and its one-time ink animation | [Homepage opening](exhibition.mjs) and [ribbon stylesheet](dist/ribbon-press.css). Visitors who prefer reduced motion see the finished artwork immediately. |
| Service directory entries | [services.html](services.html) in the repository root |
| Services page layout and AI workflow example | [services-page.mjs](services-page.mjs) |
| Studio story, leadership and industrial relationships | [editorial-pages.mjs](editorial-pages.mjs) |
| Portfolio entries and case studies | [projects.mjs](projects.mjs), [archive-projects.mjs](archive-projects.mjs), [field-projects.mjs](field-projects.mjs) and [work-journal.mjs](work-journal.mjs) |
| Shared styling, browser interactions and photographs | Stylesheets and scripts in [dist/](dist/), and images in [dist/media/](dist/media/) |

After editing, run the build from the repository root using Node.js. The build uses Node’s built-in modules and regenerates the HTML pages and script integrity hashes.

```sh
node build.mjs
```

Refresh the local preview to see the result. When adding photographs, you can generate smaller mobile versions with `python prepare-images.py` before building. This optional image step uses Pillow.

## Deploy to Cloudflare Pages

Select this repository and the `main` branch in a Cloudflare Pages project. Use the repository root, choose **None** for the framework preset, set the build command to `node build-pages.mjs`, and enter `pages-dist` as the output directory. For a manual upload, run the same command locally and upload the contents of `pages-dist/`.

The static export uses `https://gandhicolourlab.com` for canonical URLs and the sitemap. After attaching the domain, check the homepage, `/work`, `/contact`, `/favicon.ico` and `/robots.txt`. An unknown path should return HTTP 404.
