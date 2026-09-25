# Candidates for the runway lighting — screened 2026-09-25

Screened by `screen-candidates.mjs`: each site fetched, the evidence read off the page, then
every address it publishes asked of Brevo — because a brief already sent is invisible to our
logs if it went out in the 13 September campaign, which lives only in Brevo.

**5 viable and never mailed · 3 already contacted · 11 rejected or unreadable**

## Viable — Cape Town, lighting evidence, and Brevo has never mailed them

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| Home | socialight.co.za | `info@socialight.co.za` | Cape Town |  |
| Golden Circle Sound Hire and AV Rentals | goldencircle.co.za | `info@goldencircle.co.za` | Cape Town — dialling code 021 (Cape Town) |  |
| Southern Lighting Solutions - Illuminati | southernlighting.co.za | `rentals@southernlighting.co.za` | Cape Town — dialling code 011 (Johannesburg) |  |
| Blackball Rentertainment: Rent & Buy Ent | blackball.co.za | `rentals@blackball.co.za` | Cape Town |  |
| WB Lighting &#8211; The Lighting Special | wblighting.co.za | `info@wblighting.co.za` | Cape Town |  |

### Rows to paste into directory.py

```python
    ("05", "Home", "", "info@socialight.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("05", "Golden Circle Sound Hire and AV Rentals ", "", "info@goldencircle.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("05", "Southern Lighting Solutions - Illuminati", "", "rentals@southernlighting.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("05", "Blackball Rentertainment: Rent & Buy Ent", "", "info@blackball.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("05", "WB Lighting &#8211; The Lighting Special", "", "info@wblighting.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
```

## Already contacted — do not brief

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| Event Production Cape Town / Animate-Co | animateco.co.za | `info@animateco.co.za` | Cape Town | info@animateco.co.za — 2 msg 2026-09-14 |
| C&S: sound, lighting, AV and staging equ | csaudio.co.za | `info@ccppgroup.com` | Cape Town — dialling code 021 (Cape Town) | info@ccppgroup.com — 2 msg 2026-09-14 |
| Audio Visual Company based in Cape Town, | avdirect.co.za | `info@avdirect.co.za` | Cape Town — dialling code 021 (Cape Town) | sales@avdirect.co.za — 1 msg 2026-09-13 |

## Rejected, unclear or unreadable

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| AVS | avshire.co.za | `info@avshire.co.za` | **not Cape Town** — dialling code 013 (Nelspruit) |  |
| Home - Soundworks | soundworks.co.za | `info@soundworks.co.za` | Cape Town — dialling code 021 (Cape Town) |  |
| Sound FX Cape Town, Mobile Disco, PA Sou | soundfx.co.za | `—` | Cape Town |  |
| Awarded Best Wedding DJ Hire in Cape Tow | thedjcompany.co.za | `delilah@thedjcompany.co.za` | Cape Town |  |
| Event Services in Stellenbosch / Lightex | lightexhire.com | `info@lightexhire.com` | Cape Town |  |
| Home - Flash Photo | flashphoto.co.za | `—` | Cape Town |  |
| Sunshine Company - Photographic & Lighti | sunshineco.co.za | `—` | Cape Town |  |
| European Light & Design Centre / Cape To | eldc.co.za | `—` | Cape Town — dialling code 010, 021 (Johannesburg, Cape Town) |  |
| jjsound.co.za | jjsound.co.za | `pm@jjsound.co.za` | Cape Town |  |
| Progressive Production Audio and visual | ppaudio.co.za | `—` | Cape Town |  |
| blondproductions.co.za | blondproductions.co.za | `—` | unclear |  | could not read: TypeError |

---

Nothing here is `ready`. A row becomes sendable only once the address is confirmed on the
company's own site **and** Brevo comes back clean for it.

City is read from the front page and, where that names no place, from the contact, about and
get-in-touch pages — a company's own city is usually on its contact page and nowhere else.
A landline dialling code is given as evidence beside `unclear` rows: it is a clue a human rules
on, not a verdict, because a Cape Town company can publish a branch number elsewhere.
