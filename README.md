# Gandhi-colour-lab-website

Gandhi Colour Lab’s portfolio and services website for its studio in Phaltan, Maharashtra. It includes individual project pages, a searchable service directory and a WhatsApp project enquiry form.

## Preview locally

The published site is in `dist/`. From the repository root, run

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local homepage](http://127.0.0.1:8000/). On Windows, you can use `py` in place of `python`.

## Edit and rebuild

Edit the page and portfolio modules in the repository root. The root `services.html` contains the service directory entries. Shared styles, browser scripts, fonts and media live in `dist/`.

Run `node build.mjs` to regenerate the pages and script integrity hashes, then refresh the preview. The build uses Node.js built-in modules. When adding photographs, you can run `python prepare-images.py` with Pillow installed to generate smaller versions before rebuilding.

For static hosting, serve the contents of `dist/`.
