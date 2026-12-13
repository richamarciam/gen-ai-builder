# Gen AI Builder Program: landing page

Static landing page for the Error Makes Clever **Gen AI Builder Program** (DevOps v2 design system).

- `index.html`: page markup
- `styles.css`: design system and section styles
- `app.js`: animations, enquiry form, reviews carousel, hiring logos
- `config.js`: prices, batch date, contact details and `leadEndpoint` (where enquiry form submissions are sent)

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Before launch

- Set `leadEndpoint` in `config.js`. Until then, form submissions are not saved.
- Logos, awards and review photos load from dev.errormakesclever.com. Copy them into `assets/` for production.
