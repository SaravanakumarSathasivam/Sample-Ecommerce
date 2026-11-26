Kettlewick: multipage e-commerce test site (static files, no build step)

Pages: index, shop (?cat=Brewing), product (?id=KW-101), cart, checkout, thank-you.
Each is a real page load, so page-load rules fire on every navigation.

1. Open each .html file and paste your Launch embed code (or GTM snippet) where marked in <head>.
2. Serve the folder over http (for example: python3 -m http.server 8000) and open localhost:8000.
   Check that your Launch property allows the host you test on.
3. Click "Event log" (bottom right) to see every event pushed.

Data layers: window.digitalData (page object, set before your script loads),
window.dataLayer (GTM) and window.adobeDataLayer (Adobe Client Data Layer), both with GA4 e-commerce style events:
page_view, view_item_list, select_item, view_item, add_to_cart, remove_from_cart, view_cart,
begin_checkout, add_payment_info, purchase.
