# Sound Master (`soundmasterisb.pk`) — Steve Jobs Team Master Research & Redesign Dossier

**Client:** Sound Master (`https://soundmasterisb.pk`)  
**Physical Hub:** Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz, Islamabad (`0344 4555572`)  
**Social Channels:** Instagram `@soundmasterf10` | TikTok `@soundmasterislamabad` | Facebook `@soundmasterf10`  
**Audit Date:** January 1, 2027  

---

## Executive Summary: The Jobsian Diagnosis

> *"Start with the customer experience and work backwards to the technology."*

**Sound Master** is sitting on a **goldmine catalog inside a broken storefront**.  
Live inspection of `soundmasterisb.pk` shows **709 products** (`706` in stock, `3` out of stock, priced `Rs. 0` to `Rs. 725,000`) covering Pakistan’s fastest-growing high-margin vehicle segment—modern NEVs, hybrids, crossovers, and 4x4s (**BYD, Haval, Deepal, Chery, Jetour, JAC T9, GWM Tank 500, GAC AION V, MG, Changan, Toyota, Honda, Suzuki, Audi, BMW, Mercedes**).

Yet the current Shopify (`Kalles / T4S`) storefront actively repels the exact PKR 10M–30M vehicle owners Sound Master wants to serve:
1. **Identity Paradox:** Called *"Sound Master"*, yet operates as a 709-SKU general car accessories store with no clear studio positioning.
2. **Broken Storefront Plumbing:** **10 of 15** main `SHOP BY CATEGORY` links return **HTTP `404`**; the `Home` nav link points to the staging domain (`yp0101-1p.myshopify.com`); `BYD ATTO 2 TPE TRUNK TRAY` is priced at **`Rs. 0.00`**; and the floating WhatsApp bubble physically covers `"Order Now - Cash on Delivery"` and the checkout Terms checkbox.
3. **Trust & Credibility Leaks:** Uses `soundmasterisb.com@gmail.com`, unreplaced theme placeholder (`"ensure secure payment with PEV"`), conflicting hours (`SUPPORT 24/7` vs `9:00 AM – 8:00 PM`), fake urgency timers (`"9 sold in last 4 hours"` / `"72/82 viewing"`), dark unedited workshop photos on `Rs. 125,000` units, and zero workshop/team photos on `/pages/about-us`.
4. **Pakistani 4G Timeout & UX Friction:** Heavy Canva PNGs and Kalles preloader scripts trigger `10s+` navigation timeouts with gold infinity spinners; `/collections/all` filters only by Availability & Price (no Make/Model/Year); the cart shipping estimator defaults to **United States / Alabama**.

### The Core Strategic Opportunity
In central Islamabad (`F-10 Markaz`), direct neighbor **Turbo Sound** owns pure speaker/subwoofer audio, while national rivals **PakWheels AutoStore** (no ISB/RWP Pitstop), **Autostore.pk** (Lahore), **Carzstore.pk** (Lahore), and **Chaudhry Auto Store** (Lahore) lack a physical central-Islamabad installation studio. **Sound Master can claim the #1 uncontested white space in North Pakistan:**  
**Pakistan’s Premier Smart Cabin, Audio & Precision Auto Upgrade Studio — combining zero-wire-cut F-10 installation with fitment-verified nationwide delivery.**

---

## Part 1: Live Site Forensic Audit Findings (`soundmasterisb.pk`)

### 1.1 Critical Defects Observed Live
| Severity | Verified Defect | Location / URL |
| :--- | :--- | :--- |
| **P0** | **67% of main category links return 404** (10 of 15: `/collections/car-care-pro`, `/car-care-kits`, `/tyre-wheels`, `/consumer-electronics`, `/car-parts`, `/car-filter`, `/mats`, `/brands`, `/tools`, `/others`) + hero banner CTAs | `SHOP BY CATEGORY` menu & Homepage hero |
| **P0** | **Staging subdomain leak:** `Home` link `href` points to `https://yp0101-1p.myshopify.com/` + CORS/`api/collect` errors | Primary Navigation |
| **P0** | **WhatsApp widget overlaps CTAs:** Covers `"Order Now - Cash on Delivery"` in cart drawer, T&C checkbox on `/cart`, and card prices on `/collections/all` | Sitewide overlay |
| **P0** | **Mispriced `Rs. 0.00` product:** `BYD ATTO 2 TPE TRUNK TRAY` | `/collections/all` |
| **P0** | **>10s load timeouts & blank placeholders:** Hero, Floor Mats, Car Electronics, Expert Choice, and COD modal thumbnails fail/delay rendering | Homepage, `/collections/all`, COD modal |
| **P1** | **US/Alabama Shipping Estimator:** Cart drawer & `/cart` default to `United States / Alabama` instead of Pakistan | Slide-out Cart & `/cart` |
| **P1** | **Invisible `#fff` description text** on off-white background + missing `<h1>` on Homepage, About, Contact, Track123 + duplicate `<h1>` on Cultus PDP | `/collections/ca-interior-accessories-organizers`, templates |
| **P1** | **Contradictory specs & data hygiene:** LC200 panel lists `2GB/32GB` vs `2GB/64GB` + `Android 6.0` + `"Captive"` typo; Cultus mat slug `2017-2024` vs title `2023-2026`; `Cherry`/`Chery` & `Nissa`/`Nissan` duplicates; models (`MIRA`, `Probox`, `Glory`) inside `Make` dropdown | PDPs & `"Search By Your Car Model"` |
| **P1** | **Misplaced SKUs & irrelevant cross-sells:** `Toyota Yaris Android` in `4x4 / SUV`; `Haval H6 Floor Mats` in `Exterior` & `Air Press`; `Rs. 185k` headrest screens recommended on `Rs. 8,999` Cultus mats | Collection pages & PDP cross-sells |
| **P2** | **Mobile 2-col height collapse & duplicate icons:** 1-line title (`car welcome lights`) next to 10-line SKU dump (`Car Parking Camera...`); duplicate trash icons in cart; `"PEV"` payment typo; `"on all on order"`, `"9D Matts"`, raw `*` in shipping policy | Mobile grid, Trust strip, Cart, Policies |

---

## Part 2: Brand Vision, Positioning & Trust Overhaul (Steve Jobs Lead)

### 2.1 Resolving the "Sound Master" Identity Paradox
**Decision:** Do **not** kill the name *Sound Master* (it holds real F-10 Markaz street equity and `@soundmasterf10` social recall). Instead, evolve it into a **Masterbrand + Precision Sub-Descriptor** built around **3 Curated Worlds**:

* **Brand Lockup:** **SOUND MASTER** | *Smart Cabin & Precision Auto Upgrades*
* **The 3 Curated Worlds:**
  1. **Smart Cabin & Infotainment:** Tesla-style QLED/Android panels, Wireless CarPlay/Android Auto AI boxes, 360° cameras, 4K dashcams.
  2. **Acoustic Studio:** OEM-concealed speakers, DSP tuning, under-seat subwoofers, cabin sound deadening (honoring founding heritage).
  3. **Precision Fit & Armor:** Laser-measured TPE/7D/9D floor mats, trunk trays, body kits, projector/LED lighting, air press visors, car care.

### 2.2 Applying the Apple Retail Philosophy
Just as Apple designed its stores around consumer intimidation rather than stacking boxes, Sound Master must solve **Pakistan’s #1 aftermarket fear: the roadside electrician cutting factory wires and voiding 3S/EV warranties**.
* **From Crutchfield:** Persistent *"My Car"* vehicle selector + exact harness/compatibility guarantees.
* **From WeatherTech:** Elevate commodity floor mats into *"Laser-Measured Cabin Protection."*
* **From Dubai Studios (Weiss Select / Audioforce):** Stealth OEM integration, dark minimalist studio aesthetic, and appointment-ready bay bookings.

### 2.3 Target Customer Archetypes (4 Core Personas)
1. **Islamabad / Rawalpindi NEV & Luxury Walk-In:** Drives `BYD Atto 3`, `Deepal S07/S05`, `Haval H6 HEV`, `Tank 500`, `Audi/BMW`. Fears voiding high-voltage EV/3S warranties or dashboard scratches from flathead screwdrivers.
2. **Nationwide COD Accessory Buyer:** Drives `Corolla`, `Civic`, `Cultus`, `Yaris`, `Alsvin`, `Sportage` across Lahore/Karachi/Multan/Peshawar. Fears courier "pay before opening" traps, mid-year trim mismatches, and post-payment WhatsApp ghosting.
3. **Audio & Tech Enthusiast:** Spec-literate PakWheels-style buyer who fears `build.prop`-spoofed 1GB/16GB junk sold as "4GB/64GB Android 13" and rattling doors.
4. **4x4, Pickup & Fleet Upgrader:** Drives `JAC T9`, `BYD Shark 6`, `Jetour T2`, `Hilux Revo`, `Fortuner`, `LC200/300`. Wants non-rusting armor, roller shutters, and retaining OEM 360° cameras.

### 2.4 The 4 Non-Negotiable Trust Pillars (Replacing Fake Scarcity)
1. **The Factory-Coupler Guarantee (Zero-Splice Promise):** Every panel, dashcam, and audio upgrade uses pin-to-pin OEM couplers or fuse-tap/OBD harnesses—zero cut factory wires, 100% reversible, 3S/EV warranty safe.
2. **The Spec-Truth Standard (Anti-Fake-RAM Pledge):** Publish real chipset, verified LPDDR4 RAM/ROM, and display resolution with live multitasking proof (Maps + Spotify + Reverse Camera) and specs printed on the invoice.
3. **Real Installation Proof:** Replace empty About Us and dark crooked photos with bright, sharp shots of **Shop 11-A, Capital Business Center, F-10 Markaz**, uniformed technicians, proper trim tools, and real customer builds.
4. **Fitment-Verified Dispatch:** 60-second mandatory WhatsApp vehicle-year check before COD dispatch + explicit **7-Day Wrong-Fitment Replacement Guarantee**.

### 2.5 Positioning, Voice & Taglines
* **Custom Emails (Replace Gmail):** `concierge@soundmasterisb.pk` | `support@soundmasterisb.pk` | `studio@soundmasterisb.pk`
* **Voice:** *The Master Technician in a Tailored Jacket* — specific over superlative (*"CNC-Measured 3.5mm TPE"* instead of *"WORLD TOP BRANDS"*), respectful of a PKR 15M+ car, transparent about trade-offs.
* **Top 5 Tagline Options:**
  1. *Precision Upgrades. Zero Factory Compromise.* *(Recommended Primary)*
  2. *Smart Cabin. True Specs. Factory Fit.*
  3. *The Studio Standard for Modern Cars.*
  4. *Upgrade Your Drive. Keep Your Warranty.*
  5. *Engineered Fitment. Mastered Sound.*

---

## Part 3: Pakistan Niche, 7-Competitor Matrix & Merchandising (Phil Schiller Lead)

### 3.1 Pakistan 2025–2027 NEV & Crossover Boom
Pakistan’s urban aftermarket has shifted rapidly toward **NEVs/PHEVs and lifestyle 4x4s** (`Haval H6 HEV/PHEV`, `GWM Tank 500`, `BYD Atto 2/3`, `Sealion`, `Shark 6`, `Deepal S05/S07`, `Jetour T2`, `JAC T9`, `Chery Tiggo 9`). Dealerships deliver these PKR 10M–25M vehicles without:
1. Non-invasive dashcams (fuse-tap/OBD)
2. Wireless CarPlay / Android AI Boxes (unlocking YouTube/Waze on locked/wired OEM screens)
3. 9H Anti-Glare screen protectors for 12"–15.6" rotating/dual displays (~70–80% margin)
4. Odorless, laser-fit TPE cabin + trunk mats
5. Pickup roller shutters & bed liners

### 3.2 Seven-Player Competitor Benchmark Matrix
| Player | HQ / Footprint | Core Strength | Key Gap Sound Master Exploits |
| :--- | :--- | :--- | :--- |
| **Sound Master** | F-10 Markaz, ISB + Nationwide Shopify | Modern NEV/SUV SKU depth (`BYD`, `Deepal`, `Tank 500`, `JAC T9`, `Haval`) | Currently hides behind broken 404s, fake timers & zero-fitment UX |
| **Turbo Sound** | F-10 Markaz, ISB (neighbor) | Pure car audio, DSP, 1-yr install/harness warranty | No nationwide COD storefront; no exterior/TPE/NEV protection catalog |
| **Sehgal Motors** | Lahore (4) + DHA Phase 1 RWP + 3 cities | Massive scale, 180K+ YT, "Shop By Car", PPF studios | DHA RWP is far from central ISB (E-7/F-6/F-7/F-10); mass-mall feel |
| **PakWheels AutoStore** | Marketplace + Lahore Pitstops (2.87M+ YT) | Unmatched brand trust & MMY Fitment Widget | **Zero ISB/RWP installation Pitstops**; 72-hr strict defective-only return |
| **Autostore.pk** | Badami Bagh, Lahore | Fast parts/detailing dispatch, 25% advance > Rs.10k | No Islamabad physical studio; DIY/local mechanic install |
| **Carzstore.pk** | Faisal Town, Lahore | Crossover aesthetics, TPE/seat covers, token advance COD | Lahore-locked fitting; lacks deep electronics/audio expertise |
| **Chaudhry Auto Store** | Montgomery Rd, Lahore | High-volume lighting/4x4, ~63.6K YT unboxing | Wholesale/bazaar positioning; weak luxury NEV studio trust |

### 3.3 Catalog Rationalization (709 SKUs) & High-AOV Bundles
* **Tier 1 — Hero Profit Drivers (~15–20% SKUs, 60%+ profit):** CarPlay AI boxes (`Rs. 25k–68k`), QLED DSP Android panels (`Rs. 45k–135k`), 4K dual dashcams (`Onkyo`, `70mai`), laser-fit TPE mat+trunk sets (`Rs. 11k–27k`), Legender headlamps, pickup roller shutters.
* **Tier 2 — Traffic & Acquisition Drivers (~25% SKUs):** 9H glass screen protectors, TPU smart key shells, magnetic sunshades, console organizers, CAN-bus LEDs, fiber-optic ambient kits (`Rs. 12,999`).
* **Tier 3 — Cleanup (~55–60% SKUs):** Fix `Rs. 0` errors immediately; strip generic sub-Rs. 1,500 trinkets and outdated 1GB/16GB universal screens out of main navigation into post-cart Checkout Add-Ons.

**4 Flagship Vehicle-Specific Bundles (Replacing Fake `-43%` Strikethroughs):**
1. **New Car Delivery Protection Pack (`Rs. 24,500 – 34,900`):** TPE Cabin Mats + TPE Trunk Tray + 9H Screen Protector + TPU Key Cover + Microfiber Kit *(~12% pack savings)*.
2. **Smart Cabin & CarPlay Pack (`Rs. 44,900 – 76,500`):** Wireless CarPlay AI Box + App-Controlled Ambient Lighting + MagSafe Vent Mount.
3. **Night Vision & Warranty-Safe Dashcam Pack (`Rs. 46,900 – 64,900`):** 4K Front/Rear Dashcam + Non-Cut OBD/Fuse-Tap Kit + Endurance SD Card + Free F-10 Bay Install.
4. **4x4 / Double-Cab Overland Pack (`Rs. 145,000 – 225,000+`):** Aluminum Roller Shutter / Bed Liner + Mudflaps + TPE Mats + Auxiliary LED Fog/Flood Kit.

### 3.4 Pricing & Pakistani COD Risk Architecture
* **Stop Fake Discounts:** Reserve strikethroughs strictly for Clearance and transparent Bundle Savings.
* **Fix Shipping Threshold:** Raise Free Standard Shipping from `Rs. 2,999` (margin-killer on bulky mats/visors) to **`Rs. 7,500`** (or **`Rs. 4,999` for Prepaid orders**), with transparent `Rs. 299–399` flat COD delivery below threshold.
* **Tiered COD Gating (Cutting 20–35% PK RTO):**
  * `Rs. 0 – 14,999`: Full COD + automated 3-second WhatsApp confirmation (or free priority shipping for Raast/Card prepaid).
  * `Rs. 15,000 – 49,999`: `Rs. 1,000` refundable booking token (deducted from COD) for insured fitment-checked dispatch.
  * `Rs. 50,000 – 200,000+`: `20–25%` partial advance + **15-second pre-dispatch bench-test video** with customer's order number on WhatsApp.
  * **Twin Cities Walk-In:** `Rs. 1,000` F-10 bay slot booking → pay balance after installation.

---

## Part 4: UX, Information Architecture & Visual Design System (Jony Ive Lead)

### 4.1 Zero-404 Navigation Taxonomy (Replacing the 15-Item Broken Menu)
**Primary Header (7 Items):** `Shop by Vehicle` | `Audio & Tech` | `Interior & Protection` | `Lighting & Electrical` | `Exterior & 4x4` | `Car Care & Tools` | `F-10 Installation Lab`

| Upgrade Pillar | Canonical Sub-Collections | Strict Placement Rule |
| :--- | :--- | :--- |
| **1. Audio & Tech** | `/collections/android-panels`, `/carplay-ai-boxes`, `/car-audio`, `/cameras-safety`, `/installation-couplers` | All Android panels (incl. Yaris/Corolla) live here + Vehicle pages—never in `4x4 / SUV`. |
| **2. Interior & Protection** | `/collections/tpe-floor-mats`, `/luxury-floor-mats`, `/trunk-trays`, `/key-covers`, `/interior-utility` | All mats/trays live here—remove Haval mats from `Exterior` and `Air Press`. |
| **3. Lighting & Electrical** | `/collections/led-headlights`, `/projector-lamps`, `/ambient-drl-lighting`, `/auto-electronics` | All `LX-LIGHT` and LED kits live strictly here (never `Exterior Car Care`). |
| **4. Exterior & 4x4** | `/collections/air-press-visors`, `/body-kits-spoilers`, `/exterior-trims`, `/4x4-offroad` | `4x4 / SUV` only holds structural/off-road SUV gear (LC300, Prado, Revo, Tank 500). |
| **5. Car Care & Tools** | `/collections/car-care-chemistry`, `/detailing-tools`, `/filters-wipers` | Consolidates orphaned `/car-care-pro`, `/tools`, `/car-parts`. |
| **6. Shop by Vehicle** | Dynamic Metaobject pages grouped by Mainstream (`Toyota`, `Honda`, `Suzuki`), Korean/SUV (`Kia`, `Hyundai`, `MG`), New-Gen NEV/Chinese (`Haval`, `BYD`, `Deepal`, `Changan`, `Chery`, `GWM Tank`, `Jetour`), 4x4/JDM | Auto-populated via `vehicle_fitment` Metaobjects. |

### 4.2 "My Garage" Fitment Engine Specification
* **4-Step Cascading Selector:** `Make` (clean canonical list) → `Model` → `Generation / Year Range` (using Pakistani terms: *Civic Reborn 2006–2012*, *Civic X 2016–2021*, *Civic XI 2022–2026*, *Haval H6 Pre-Facelift vs Facelift*) → `Trim / Audio Spec` (conditional: *Factory 360° / JBL* or *5- vs 7-Seater*).
* **Sticky Header Pill:** `[ ✓ My Garage: 2024 Haval H6 HEV | Change ]` saved to `localStorage` + Cart Attribute (`_garage_vehicle`).
* **Collection Badges:** Emerald `✓ Fits your 2024 Haval H6` | Slate `Universal Fit` | Amber warning on non-matching items.
* **Collection Filter Sidebar:** `My Garage`, `Category`, `Brand / Spec Tier`, `Availability (In Stock F-10)`, `Price (PKR)`.
* **Data Hygiene:** Shopify `vehicle_fitment` Metaobjects; `Slug == H1 == Year Range`; normalized 65-char titles with **zero emojis**.

### 4.3 Two Bespoke PDP Blueprints
1. **Blueprint A — High-Ticket Tech & Audio PDP (`Rs. 40k–725k`):**
   * 55/45 gallery (studio + F-10 in-dash + rear OEM coupler + 15s CarPlay demo) + Buy Box with Garage Match Banner.
   * **Apple-style Variant Cards** (`4GB/64GB` vs `8GB/128GB QLED`) dynamically updating SKU, price, and the **Verified Spec Truth Table** (preventing `2GB/32GB` vs `2GB/64GB` or `Android 6.0` errors).
   * **Compatibility Pills:** `Standard Audio` vs `Factory JBL / 360° Camera (Includes CAN-Bus)`.
   * **Fulfillment Toggle:** `Book F-10 Islamabad Install` vs `Nationwide COD (w/ Labeled Plug & Play Harness)`.
   * **"What’s In The Box"** flat-lay diagram + **Vehicle-Matched Cross-Sells** (dashcam, AHD cam, screen protector).
2. **Blueprint B — Custom-Fit Interior/Exterior PDP (`Rs. 3k–35k`):**
   * Studio + top-down footwell + macro edge-lip + water-bead shots.
   * **Mats vs Mats+Trunk Bundle** selector (`Save Rs. 1,500`).
   * **Interactive TPE vs 9D Material Comparison Matrix** (cleaning speed, spill lip, heat odorlessness).
   * **Cross-Sell Guardrail:** Only show `same_vehicle` AND `price <= 2.5x primary_sku` (no `Rs. 185k` screens on `Rs. 8,999` Cultus mats).

### 4.4 Frictionless Cart Drawer & 1-Step COD/Booking Modal
* Suppress floating WhatsApp widget whenever `cart-drawer-open`, `cod-modal-open`, or `mobile-menu-open` is active.
* Remove US/Alabama estimator; show clean Pakistan shipping status + single trash icon.
* **Fulfillment Fork inside Drawer:** `(●) Nationwide COD` vs `( ) Islamabad F-10 Workshop Install/Pickup`.
* **1-Step Modal:** Dynamic fields (City/Address for COD; Preferred Date & Time Window for F-10 Install) + pre-filled `Confirm Your Car Make/Model/Year` box + 1-tap WhatsApp order sync (`0344-4555572`).

### 4.5 Visual Design System & F-10 Studio Photography Playbook
* **Color Tokens:** `#FFFFFF` primary canvas, `#F5F5F7` card surface, `#161618` ink, `#6E6E73` muted, `#C99A1C` brushed gold (`#8F6A05` text for WCAG AA), `#0F766E` fit-verified teal, `#D92D20` alert red.
* **Typography:** Drop `Libre Baskerville`; pair **`Plus Jakarta Sans`** (headings) + **`Inter`** (UI/body, `tabular-nums` for PKR pricing).
* **Card Grid Normalization:** Strict `1:1` image aspect ratio + `2-line` title clamp (`min-height: 2.6em`) so mobile 2-column grids never misalign.
* **F-10 Light Corner (~Rs. 15k–25k setup):** 1.5m seamless `#E8E8EC` matte grey backdrop, two `5500K` LED softboxes at 45° + foamboard bounce (kills screen glare), `2x` smartphone lens on tripod. Export clean WebP banners without baked Canva text; render crisp HTML/CSS overlays instead.

---

## Part 5: Technical, SEO, Speed & O2O Growth Plan (Craig Lead)

### 5.1 P0 / P1 / P2 Technical Stack & Speed Budget
* **P0 Immediate (Days 1–3):** Fix `yp0101-1p.myshopify.com` Home link + domain primary redirect; import 301 redirect map for all 10 broken 404 categories + `/collections/brands` + `/collections/car-care-pro`; price-audit `Rs. 0.00` SKUs (`BYD ATTO 2 TPE TRUNK TRAY`) + add Shopify Flow `price <= 0` draft guardrail; fix WhatsApp `z-index`/visibility; disable US/Alabama estimator.
* **P1 Triage (Days 4–10):** Sanitize inline `#fff` HTML in collection descriptions; unify policies/hours/shipping copy; clean typos (`PEV`, `Matts`, `*`).
* **P2 Platform Upgrade (Weeks 2–4):** Migrate off bloated Kalles/T4S onto clean **Shopify OS 2.0 (`Horizon` or `Dawn`)**.
* **Pakistani 4G Performance Budget (Tested at 4G + 4x CPU throttle):**
  * **LCP:** `≤ 2.5s` (delete gold infinity preloader; `eager` + `fetchpriority="high"` on Hero)
  * **INP:** `≤ 200ms` (zero jQuery; async Shopify Web Pixels)
  * **CLS:** `≤ 0.1` (explicit dimensions + `aspect-ratio`)
  * **Initial Page Weight:** `< 1.2 MB` | **JS:** `< 300 KB` | **Hero Banner:** `≤ 80–100 KB` WebP (`1600px`/`800px`) | **Thumbnails:** `≤ 25–45 KB`

### 5.2 Local & Programmatic SEO Architecture
* **Local Service Pages:** `/pages/islamabad-installation-center-f10-markaz` and `/pages/android-panel-installation-islamabad` targeting `car accessories F-10 Markaz Islamabad`, `Android panel installation Islamabad`, `car audio shop Islamabad`.
* **Programmatic Model Pages:** `/collections/haval-h6-accessories`, `/collections/byd-atto-3-accessories`, `/collections/land-cruiser-tesla-screens`, `/collections/honda-civic-2022-2025-accessories`.
* **Technical SEO Hygiene:** Strip `| within: collection` from product card URLs so canonical URLs resolve cleanly to `/products/{handle}`; enforce strict single `<h1>` per page; deploy `AutoPartsStore` / `LocalBusiness` (consistent `2H Capital Business Center, F-10 Markaz, Islamabad` NAP), `Product` + `Offer` (PKR + `mpn` + `sku`), `FAQPage`, and `BreadcrumbList` JSON-LD schemas.

### 5.3 Omnichannel O2O & Social Conversion Funnel
1. **TikTok (`@soundmasterislamabad`) / IG (`@soundmasterf10`) Reels → Deep-Link PDP:** Never send video traffic to `/` or `/collections/all`. Link directly to the featured Model+Product landing page with UTM tags, and embed the compressed install clip inside the PDP gallery.
2. **3-Second Automated WhatsApp COD Confirmation:** Connect Meta WhatsApp Business API (**WhatFlow / Marksol / ShipOps**) to send bilingual English/Roman Urdu order confirmation buttons within 3 seconds of checkout, auto-tagging confirmed orders `Verified-COD` via Shopify Flow.
3. **Replace Track123 with Pakistan Multi-Courier Stack:** Integrate **Courierify / ShipOps** with **PostEx, Trax, TCS, Leopards, M&P** for 1-click booking and a branded `soundmasterisb.pk` tracking page with automated WhatsApp delivery milestones.
4. **Google Maps Review Loop:** Trigger automated WhatsApp review request 2–3h post F-10 bay install (plus counter QR standee) and 24h post courier delivery—routing 4–5★ to Google Maps (prompting car + service keywords) and 1–3★ privately to the F-10 workshop manager.

---

## Part 6: Prioritized Execution Roadmap

| Phase | Timeline | Focus & Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1: Emergency Triage** | **Days 1–3** | Fix `yp0101-1p` Home link; upload 301 redirects for 10+ 404 URLs; fix `Rs. 0` BYD tray + all `<=0` prices; suppress WhatsApp over Cart/COD; remove US/Alabama estimator; fix `#fff` invisible text; switch Gmail to `@soundmasterisb.pk`. |
| **Phase 2: Trust, Catalog & COD** | **Days 4–14** | Remove fake urgency timers & `"PEV"` copy; reconcile hours/shipping (`Rs. 7,500` free threshold + tiered COD advance rules); shoot F-10 Light Corner studio + workshop photos; launch 4 Vehicle Bundles; deploy WhatsApp COD confirmation & Pakistan multi-courier tracking. |
| **Phase 3: Apple-Grade Redesign** | **Weeks 2–4** | Build clean **Shopify OS 2.0 (`Horizon` / `Dawn`)** theme with `#FFFFFF`/`#F5F5F7`/`#C99A1C` tokens, `Plus Jakarta Sans + Inter`, **"My Garage" Metaobject Fitment Engine**, Blueprint A/B PDPs, F-10 Bay Booking flow, `<2.5s LCP`, and full JSON-LD SEO stack. |
