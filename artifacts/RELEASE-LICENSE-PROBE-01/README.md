# #438 bounded license probe

Run `python3 scripts/probe-release-licenses-01.py` from the repository root. Requires curl and pdftotext. Results record response body hashes, final URLs, HTTP status and nearby notice strings. Requests use at most five concurrent processes, 15-second curl limits and a 15 MB size limit. Results can change as publishers change.

The probe reports notice candidates only. It does not establish that a notice applies to the exact source or to third-party material. PDF extraction is used for PDF responses. In particular, DOI landing pages can contain the DOI Foundation's own license, and journal footers can describe site-wide policy. These are insufficient for article clearance.

The pinned TALPCo readme explicitly says TALPCo is CC BY 4.0. Several GAE publications' PDF abstracts contain an adjacent CC BY 4.0 notice, including the Hamdan, Nabtalian, Ambon, Nasri, Aziz and Rashid files. The KAJH article landing page explicitly places the CC BY 4.0 statement in Article Details. The MDPI article page identifies the article as CC BY. APiCS displays a CC BY 4.0 notice for its edited survey. Pawa FAQ licenses the paper with attribution and exclusions documented in RIGHTS-EVIDENCE-01.

The probe could not retrieve the pinned Wiktionary revisions. Several DOI resolutions returned 404 or publisher 403, and some PDF responses were unavailable. Shellabear's scan has no CC BY grant established by this probe. For Nomoto, the DOI response was inconclusive; use the independently identified repository PDF in RIGHTS-EVIDENCE-01 and verify the specific passage.

No source-specific third-party quotation clearance or candidate expression comparison is established by this automated scan. Inspect cited passages, quotation credits, figures and separately licensed material individually. Retain attribution and change notices when licensed expression is reused. This evidence does not authorize public release.
