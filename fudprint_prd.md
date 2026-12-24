# Fudprint PRD

_Written 2026-12-24. This is the fixed baseline: later decisions go in [DECISIONS.md](DECISIONS.md), which wins where the two differ._

## Summary

Fudprint is a personal tracker for restaurants, cafes, bars and other food and drink places. It answers two questions quickly: “what did I think of that place?” and “where should I go near here?”

It replaces a Google Sheet that has no map and no visit dates, and that keeps cuisines and dishes together in one notes column. It is an installable web app, used mostly on a phone.

**Goals**

- Record a place in under a minute, from a search result.
- Keep places already visited clearly apart from places saved to try.
- Find a place by map, cuisine, type, tag, rating or Michelin distinction.
- Capture visit dates from the start, so a yearly recap is possible later.

**Not in the first version:** accounts for other people, friends or social feeds, public reviews, booking, recommendations, photos, ratings for single dishes, and offline use.

## What the references show

| Reference | Worth borrowing | Leave out |
| --- | --- | --- |
| Current spreadsheet (private) | A Visited checkbox, a rating and short notes, grouped by city | Cuisine, dishes and Michelin stars all mixed into one Notes column |
| [Inga’s guide](https://ingatylam.notion.site/Inga-s-Restaurant-Guide-74f428466e784eab8ef48a3df124b70d) | Cards showing style of place, cuisine, food type, favorite dishes and price at a glance | Its cards show no rating or map |
| [Beli](https://apps.apple.com/us/app/-/id1478375386) | Maps of places been and places to try; favorite dishes; filters | Ranking places against each other, friends and the newsfeed |
| [Forkprint](https://apps.apple.com/ae/app/forkprint/id6757564196) | A private journal with a 5-star scale, tags, map and filters | Keeping data on one device only |
| Yelp | [Collections shown on a map](https://smartphones.gadgethacks.com/how-to/use-yelp-collections-find-new-places-keep-your-bookmarked-locations-more-organized-0194859); [filters such as reservations and outdoor seating](https://searchengineland.com/exclusive-the-most-popular-yelp-search-filters-377209) | Public reviews |

The spreadsheet has 712 places across seven city tabs. Of these, 379 are marked visited, 377 have a rating (from 4 to 10), and 67 list more than one location.

## Requirements for the first version

Each requirement has an ID so that tests and later decisions can point to it.

### Access

| ID | Requirement | Done when |
| --- | --- | --- |
| A1 | Only the owner can sign in | There is no sign-up, and every page and action except the health check needs a sign-in |
| A2 | Record an owner on every place | More accounts could be added later without reworking the data |

### Places

| ID | Requirement | Done when |
| --- | --- | --- |
| P1 | Add a place by searching its name | Picking a result fills in the name, address and map position |
| P2 | Add a place by hand | A name and a typed address, or a pin dropped on the map, is enough when search finds nothing |
| P3 | Mark a place as Want to try or Been | Every place has exactly one of the two, and each has its own list |
| P4 | Move a place from Want to try to Been | One tap on Been it, with the date, rating and notes optional |
| P5 | Rate a place from 1 to 5 in steps of 0.5 | Only Been places can be rated; a rating can be left empty, changed or cleared |
| P6 | Edit or delete a place | Deleting asks for confirmation first |
| P7 | Warn about duplicates | Adding a place that is already saved offers to open it or add a location to it |

### Categories, tags and notes

| ID | Requirement | Done when |
| --- | --- | --- |
| C1 | Set one or more cuisines | Chosen from a starter list, and new ones can be added |
| C2 | Set one or more establishment types | Restaurant, cafe, bar, bakery, dessert, food truck and others |
| C3 | Set a Michelin distinction | None, Selected, Bib Gourmand, or 1, 2 or 3 Stars, entered by hand |
| C4 | Add tags | Tags are grouped: Reservations (required, recommended, walk-in only), Dress code (casual, smart casual, formal) and Food (noodles, pizza, cocktails); custom tags can be added |
| C5 | Keep a short list of notes | Each note is marked as an item liked or as important, and can be reordered or deleted |
| C6 | Set a price level | Optional, on a four-step scale from cheap to very expensive |

### Locations and closures

| ID | Requirement | Done when |
| --- | --- | --- |
| L1 | Give a place one or more locations | Each location has its own address and pin; one rating, plus cuisines, tags and notes, covers the whole place; differences between branches go in notes |
| L2 | Record which location was visited | A visit can name a location, and the place page shows which ones have been visited |
| L3 | Mark a location permanently closed | It keeps its history and can be reopened |
| L4 | Mark a whole place permanently closed | All its locations close; its rating and notes stay, and it is hidden from the map and Want to try unless closed places are shown |

### Visits

| ID | Requirement | Done when |
| --- | --- | --- |
| V1 | Log a visit with a date and, if wanted, a location | Repeat visits are kept separately, and logging one marks the place as Been |
| V2 | Allow a visit with no date | Places from before Fudprint don’t need an invented date |

### Finding places

| ID | Requirement | Done when |
| --- | --- | --- |
| F1 | See saved places on a map | Been and Want to try pins differ by shape as well as color, and a tapped pin opens a summary |
| F2 | See the same places as a list | Sorted by rating, name, date added or distance |
| F3 | Filter by status, cuisine, type, tag, rating, price, Michelin and area | Filters combine, and carry over between map and list |
| F4 | Search saved places by name, note or tag | Results update the map and the list |
| F5 | Show what is near me | Uses the phone’s location only after permission, and the app works without it |

### Import

| ID | Requirement | Done when |
| --- | --- | --- |
| I1 | Import all seven city tabs once | Every row is imported or listed as needing attention; nothing is dropped silently |
| I2 | Set the status from the Visited checkbox | Checked rows become Been with an undated visit; the rest become Want to try |
| I3 | Convert ratings from 10 to 5 | Each rating is halved, so 9 becomes 4.5 and 7 becomes 3.5 |
| I4 | Split locations | “Belmont/Fremont” becomes two locations, each waiting for its address to be confirmed |
| I5 | Read locations out of names | In the LA/OC tab, most locations are inside the name, as in “Sugarfish (Pasadena)” |
| I6 | Suggest categories from the notes | “1M\*, Californian” suggests 1 Star and Californian; the original note is kept |
| I7 | Review before saving | Rows in LA/OC, Seattle, Hawaii and Boston are flagged, since those tabs have no visits marked at all |

## Data model

A place is the thing you have an opinion about; a location is somewhere you can go. Keeping them separate lets one rating cover a chain while each branch has its own pin.

| Record | Holds | Belongs to |
| --- | --- | --- |
| Place | Name, status (Want to try or Been), rating, price level, Michelin distinction, website, date added | One owner |
| Location | Address, city, coordinates, permanently closed or not, map provider’s ID | One place |
| Visit | Date (optional), location (optional) | One place |
| Note | Text, kind (liked or important), order | One place |
| Cuisine, type, tag | Name, and a group for tags | Shared by many places |

- **Closed is separate from status.** A place can be Been and closed, or Want to try and closed.
- **A place counts as closed when all its locations are closed.** It isn’t stored twice.
- **A location can wait for an address.** Imported rows often have only a city. They show in the list as needing an address and have no pin until it is confirmed.
- **Ratings are checked in the database too:** 1 to 5, in steps of 0.5.

## Map and place search

**The provider is still open.** The leading option is Geoapify for search, with MapLibre and OpenFreeMap for the map. Mapbox’s free map allowance is generous, but its terms don’t fit an app whose purpose is to save the places it finds.

| Option | Free allowance | Can results be saved? |
| --- | --- | --- |
| Geoapify + OpenFreeMap | [3,000 searches a day](https://www.geoapify.com/address-autocomplete/), no card; [no limit on map views](https://openfreemap.org) | [Yes](https://www.geoapify.com/address-autocomplete/), with attribution |
| Mapbox | [50,000 map loads and 500 search sessions a month](https://www.mapbox.com/pricing.md) | [Not temporary results](<https://cdn.prod.website-files.com/609ed46055e27a02ffc0749b/6a60463142f6478d57642594_Mapbox%20Product%20Terms%20(July%2021,%202026).pdf>). Storable geocoding costs $5 per 1,000 with no free tier, and has limits on use |
| Google Maps | [10,000 map loads a month; 1,000 to 10,000 place lookups by type](https://developers.google.com/maps/billing/pricing) | [Only the place ID](https://developers.google.com/maps/documentation/places/web-service/policies); coordinates for up to 30 days |

This is a reading of the published terms, not legal advice. Allowances were checked in December 2026.

- **Main risk: coverage.** Geoapify is built on OpenStreetMap, which may miss new or small places. Before choosing, search for 20 places from the spreadsheet. If fewer than 16 are found, look at the other options again.
- **Fallback:** adding by address or dropped pin (P2) always works.
- **OpenFreeMap has no uptime guarantee.** The map style address is a setting, so it can be swapped without changing features.
- **Search goes through the server.** The search key never reaches the browser, and requests wait for a pause in typing.

## Build order

Each step is usable on its own.

1. **Record places:** add by hand with a typed address (pins come in step 2), status, rating, categories, tags, notes, locations, visits and closures, behind a sign-in.
2. **Find them:** place search, the map, the list, filters and near me.
3. **Bring in the spreadsheet:** import, then confirm addresses.

## Later: the yearly recap

A swipeable year in review, in the spirit of [Beli Plated](https://secretnyc.co/beli-plated-2025-top-new-restaurants-world/) and Spotify Wrapped. It could show places visited, new places against returns, top five, favorite cuisines, most visited spot, cities, and a map of the year.

It depends on dated visits, which can’t be recovered afterwards. That is why visit logging (V1) is in the first version. Visits without a date are left out of the recap.

## Open questions

- [ ] Which map and place search provider should Fudprint use? Settle this before step 2 of the build order; step 1 doesn’t need it.
