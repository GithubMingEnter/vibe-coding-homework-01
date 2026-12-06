# Static hosting checks

Keep site files in the configured publish directory; in this project it is `docs/`. Use relative asset, script and stylesheet paths, including for any future game resources. Test with a local HTTP server from the publish directory and, where possible, under a project subpath so root-relative references are exposed. Check missing assets, console errors, loading and game controls after navigation and refresh.

For GitHub Pages, inspect the actual repository configuration before giving deployment instructions; do not assume a branch, URL, or that deployment is enabled. Only claim public availability after checking the real deployed URL. Pushing and changing hosting settings require the user's authorization.
