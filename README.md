# LUXE — Modern Marketplace

This repository contains the recoverable production application bundle for the existing LUXE marketplace.

## Deployment
- Hosted on Vercel.
- Production branch: `main`.
- Pushes to `main` trigger Vercel deployments through the connected GitHub integration.
- `index.html` loads `catalog.b64`, decodes the gzip-compressed application document, and renders it in the browser.

## Source recovery note
The original editable source tree was not present in the connected GitHub repository. The deployed application document was recovered from the existing public Vercel deployment and preserved as a deployable static bundle. This is a production-artifact recovery, not a reconstruction of the original component-level source project.
