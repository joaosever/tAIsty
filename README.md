# tAIsty: landing page

A static website with no build step.

## Folder layout
- `index.html`   page text and structure (hero description, making of, citation)
- `style.css`    colours, fonts, layout (page colours are at the top)
- `data.js`      the dataset: categories, tag colours, and the tags of each video. Edit this most.
- `script.js`    the code that builds the page from data.js (you rarely need to touch it)
- `images/`      logos and icons; `images/tags/` is where the tag vectors go
- `videos/`      the 24 authentic videos, named by video number (e.g. `111.mp4`)
- `thumbs/`      optional preview pictures, same names as the videos (e.g. `111.jpg`)
- `downloads/`   the dataset zip and the thesis PDF




## Publish
Cloudflare Pages: Workers & Pages > Create > Pages > Upload assets, then drag the whole folder in.
