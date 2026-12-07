# Lakeview Threading Salon website concept

A concept redesign for Lakeview Threading Salon, 739 W Belmont Ave, Chicago. Built by Jason Kemp to show what a new site could look like. It is not the salon's live site. Nothing here books or charges, and every page says so.

## What is in the folder

```
index.html      All pages. Routes: #/ #/services #/book #/gallery #/visit #/admin
css/site.css    Styles. Colors and fonts are the variables at the top.
js/site.js      Prices, hours, the service picker, the request form, the demo inbox.
img/            Photos (webp) and two "before" screenshots.
.nojekyll       Empty on purpose. Keep it so GitHub Pages serves the files as they are.
README.md       This file.
```

There is no build step. Open index.html in a browser and it runs.

## How to edit

- **Prices and services:** `js/site.js`, the `SERVICES` list at the top. Each line is `['Name', price]` or `['Name', price, 'note']`.
- **Home page short list:** `QUICK` in `js/site.js`.
- **Hours:** `HOURS` in `js/site.js`. One entry per day, Sunday first. `null` means closed. The hours tables, the open or closed line and the form's time picker all read from it.
- **Address, phone, email, Google rating line:** `index.html`. Search for `739 W Belmont`, `348-0250`, `gmail.com` and `4.8 on Google`.
- **Colors and fonts:** the `:root` block at the top of `css/site.css`.

## Where each fact came from

Checked December 7, 2026.

| Fact | Source |
| --- | --- |
| Name, address (739 W Belmont Ave, Chicago, IL 60657) | lakeviewthreadingsalon.com footer and contact page; Google Maps listing |
| Phone (773) 348-0250 | lakeviewthreadingsalon.com; Google Maps listing |
| Email lakeviewthreadingsalon@gmail.com | lakeviewthreadingsalon.com contact page |
| Hours: Mon to Fri 11 am to 7 pm, Sat 10 am to 5 pm, Sun closed | lakeviewthreadingsalon.com home page; Google Maps listing. The site's booking page says "Wednesday: Closed", which does not match either source, so it was not used. |
| All 40 services and prices | lakeviewthreadingsalon.com/pricing.html |
| "Walk-ins always welcome" | lakeviewthreadingsalon.com home page |
| Threading description (fast, precise, gentle, no products on the skin) | lakeviewthreadingsalon.com home page |
| 4.8 on Google from 232 reviews | Google Maps listing |
| No online booking provider | The site's own form is the only booking path found. No Vagaro, Booksy, Square or similar link was found. |

Left off because it could not be verified: staff names, year founded, license numbers, nearby transit and parking, service durations other than the two the salon lists, and customer quotes.

Notes on the price list: the salon's page lists tint and lash services under Threading; this concept gives them their own group. The salon lists "Hair oil massage 20 minutes, $25" under Waxing; it is shown under Hair care here. "Brazailian" is corrected to Brazilian. Confirm all of this with the owner.

## Photos to replace before launch

All photos were cropped from screenshots of the salon's own public gallery page and are small. They are for preview only.

| File | What it shows | Before launch |
| --- | --- | --- |
| img/henna-hand.webp | Henna on a hand, pink fabric | Replace with owner-supplied photo before launch |
| img/henna-bridal.webp | Henna on hand and forearm | Replace with owner-supplied photo before launch |
| img/henna-foot.webp | Henna on a foot | Replace with owner-supplied photo before launch |
| img/waiting-area.webp | Waiting area, no people | Replace with owner-supplied photo before launch |
| img/salon-floor.webp | Threading floor, one staff member and one client at a distance | Replace with owner-supplied photo before launch. Shows staff: needs the owner's OK. |
| img/threading-chair.webp | A threader at work, face visible | Replace with owner-supplied photo before launch. Shows identifiable staff: needs the owner's OK, and the staff member's. |
| img/before-home.webp, img/before-booking.webp | Screenshots of the current site | Delete with the "About this concept" panel at launch |

The salon's logo file is not used. The name is set in type.

## What works and what is a demo

- Works: routing, the price list, the service picker and total, the opening hours check, the open or closed line (read in Chicago time).
- Demo: the request form saves to this browser's localStorage only. Nothing is sent to the salon. The staff inbox at `#/admin` reads the same storage and has no login.
- In production the form would post to a real backend and the inbox would sit behind a real staff login. Jason has used Supabase auth for this on other sites.
- The site never shows live availability. The time picker lists opening hours only.

## Put it on GitHub Pages

1. Create a new public repository on GitHub.
2. Push the contents of this folder to the `main` branch, including the empty `.nojekyll` file.
3. In the repository, open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. Wait a minute and open the address GitHub shows. All paths are relative, so it works from a project URL.

## Launch checklist

- [ ] Owner confirms every price, the hours, and the two hair oil massage entries.
- [ ] Replace every photo in the table above with owner-supplied photos.
- [ ] Remove the concept note, the footer note, the "About this concept" panel and the two before screenshots.
- [ ] Remove `<meta name="robots" content="noindex, nofollow">` from index.html.
- [ ] Add LocalBusiness schema (JSON-LD) with the `BeautySalon` subtype: name, address, phone, hours, price range.
- [ ] Swap the demo form for a real backend and put the staff inbox behind a real login.
- [ ] Update or remove the Google rating line so it does not go stale.
- [ ] Point lakeviewthreadingsalon.com at the new site and add the custom domain in Settings, then Pages.
