# Author response to LF-R4 and LF-R5

LF-R4 carries the historical pack in the rights history. The gate recomputes
its content checksum and validates every before record against that pack.
For the LANG-FIX-01 candidate the historical checksum is fixed to
`de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565`.
A generic workflow may supply an external baseline path and byte SHA-256.
The gate verifies the bytes and recomputes the content checksum in either form.
Tests alter the historical rights record and recompute the claimed checksum,
and also exercise a separately pinned baseline.

LF-R5 requires one public credit entry per rights record. Each entry binds
one source ID and one rights record ID. Title, creator, publisher, source URL,
license, license URL, attribution, scope notice and permitted uses must match
the reviewed records. The scope notice comes from the source usage mode.
The existing graph audit rejects ambiguous multiple eligible grants for one
subject. The credit validator checks each recorded grant individually, and
currently rejects content-asset rights until a separate asset credit format
is provided.

The counterexamples replace publisher, license, attribution, source URL,
license URL and scope notice across all 195 synthetic entries. Each change
is rejected. A separate multi-grant test checks that every grant needs its
own entry. Human review must establish the actual grants and restrictions.
Independent recheck remains required.
