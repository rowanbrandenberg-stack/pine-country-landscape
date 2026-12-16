# Pine Country Junk Removal — launch checklist

Self-contained static microsite in this directory. This is staged code, not a registered DBA or deployed website. The existing PCL junk-removal service page is intentionally unchanged until launch.

## Before launch
- Confirm Arizona trade name owner is Pine Country Landscape LLC; confirm public business mailing address and first-use information. File at https://apps.azsos.gov/apps/tntp/index.html ($10 standard fee); do not claim registration before approval.
- Confirm commercial junk hauling is covered by insurance and applicable local hauler requirements. No demolition, hazardous waste, or licensed work beyond ROC scope.
- Confirm domain and registration quote before purchase. Use GitHub for source. Review GitHub Pages limits before choosing hosting; this site has no online checkout or transactions, but a commercial static host may be preferable if required.
- Verify phone and parent company's license (published on current Pine Country site: +19288638198, ROC 368709 CR-21).
- Reconcile existing landscaping site junk price ($295/load) with the proposed new schedule. No conflicting pricing on launch.
- Confirm trailer dimensions, allowable load weight, special disposal fees and margin rules.
- Replace the domain token in robots.txt, sitemap.xml, llms.txt, and add canonical URL, Open Graph URL and schema URL. Only deploy files from this folder on standalone domain. Test real mobile SMS links and confirm photo attachment workflow.
- Link from PCL homepage and existing junk service page; avoid duplicate content (update existing service page to a short description linking to the microsite).
- Verify the domain in Google Search Console and Bing Webmaster Tools, submit sitemap, request indexing. Google/AI search placement is not guaranteed. Do not create a duplicate Google Business Profile.
- Test a real inquiry only with Rowan's approval. Do not auto-book during snow events.

## Intake flow
The site contains a no-server quote builder with request preview and copy fallback. It opens the customer's SMS app, but the customer must attach photos and send. No lead is stored on site or automatically sent. Existing PCL intake is at https://pinecountrylandscape.com/?pick=junk#inquiry; use this only after testing whether the current form routes junk leads correctly. Do not send PII to public GitHub issues or commits.

A private operations intake can use the existing PCL call desk and lead queue after access/permissions and schema are verified. Suggested initial routing: Sloane collects missing information, Günther drafts the quote and route, Rowan approves final quote and appointment, crew logs actual costs, Tia reconciles. An integration has not been activated.
