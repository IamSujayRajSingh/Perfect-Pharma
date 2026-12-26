# Perfect Pharma website

Static website with cash-on-delivery ordering. No payment gateway.

- `dist/` is the finished site. Upload its contents to any web host.
- `src/products.mjs` holds products, prices and copy. `src/details.mjs` holds usage steps and FAQs.
- `config.json` holds the phone number, the form endpoint and the Meta and Google IDs.
- `google-apps-script.gs` saves orders to a Google Sheet. Setup steps are at the top of the file.
- `photo-originals/` holds the full-size product photos.

After any change, run this with Node.js installed (nothing else to install):

    node build.mjs

Until `formEndpoint` is set in `config.json`, orders open in WhatsApp for the customer to send.
