# Candidate UI captures

Source revision `11bc68ada4e289fd20dc71a7a3d0e11b8fb8fdc1`. Chromium,
device scale 1, viewport 320 × 900 and 1280 × 900. Screenshots are full-page
captures of the local assembled candidate. The source credits view is filtered
to the TUFS corpus. These images do not establish public authorization.

The temporary checkout was created with `git archive` and used the existing
node_modules through a symlink. Build ID was explicitly set to the source
revision because the archive has no Git metadata. The preview ran on port 4299.

```sh
REVIEW_TEMP=$(mktemp -d /tmp/langfix-capture.XXXXXX)
git archive 11bc68ada4e289fd20dc71a7a3d0e11b8fb8fdc1 | tar -x -C "$REVIEW_TEMP"
ln -s "$PWD/node_modules" "$REVIEW_TEMP/node_modules"
(cd "$REVIEW_TEMP" && BUILD_ID=11bc68ada4e289fd20dc71a7a3d0e11b8fb8fdc1 ./node_modules/.bin/vite build)
(cd "$REVIEW_TEMP" && ./node_modules/.bin/vite preview --host 127.0.0.1 --port 4299 --strictPort)
```

With the preview running, from the repository root in another terminal run
`node artifacts/LANG-FIX-01/captures/capture.mjs`. Set `CAPTURE_BASE_URL` to
use another preview address. Stop the preview after capture.

The ordering images show both target-expression hints at lesson 38 step 1 and
the question-mark segment at step 7. The source credits images show the
filtered attribution and license links. No screen-reader speech was tested.
