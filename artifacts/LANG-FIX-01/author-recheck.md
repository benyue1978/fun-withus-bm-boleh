# Author response to independent review cc3aa75

LF-R1 · S2 · Fixed in the current revision. The projection now obtains all
changed puzzle version references from the corrected pack. The standalone
v1.3 audit test checks structural pass and all puzzle references. The original
review-status blocker remains in the internal draft.

LF-R2 · S2 · Fixed in the current revision. The export and finalization tool
prepares a new candidate and its bound outputs before authorization. The public
gate consumes the new candidate through its existing authorization path.
Synthetic tests exercise a fresh authorized public build and reject an old
authorization after candidate replacement. The finalizer rejects unrelated
content changes and requires recorded audit clearance. No actual approval
or launch is claimed.

Independent recheck of both findings is required on the resulting commit.
