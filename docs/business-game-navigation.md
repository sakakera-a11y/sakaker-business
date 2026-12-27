# Business entertainment navigation

The Entertainment Station is implemented in `assets/business-entertainment.js`; the independent navigation/controller is `assets/business-game-host.js`. The four standalone games are served locally on the Business origin. Local games keep their original engines, and their close actions reopen the station without a new tab or a top-level navigation.

- Update game engines separately from the host. Keep the game route in the host allowlist and preserve the game's normal exit cleanup. The frame can either send a validated `sak-business-game-close` message, use its existing football/pool exit message, or navigate locally to the Business root; the host closes the frame and restores the station.
- The outside-frame Return to station button calls the game's own exit control first. If an updated game no longer offers a functional exit, the host provides a confirmation-based fallback.
- Pong 2 and Solitaire were copied from the owner's original Sakaker repository at e17e07ab21d3d461135dd39562c9314e6d725cce. Online services and Drive authorization are intentionally unchanged. Browser-local saves from another origin do not migrate automatically; use the existing Drive save/restore feature for Solitaire.
- The Google Drive homepage sync re-injects the separate launcher/controller bootstrap using `.github/scripts/ensure_chess_launcher.py`, rather than restoring the obsolete inline navigation.
- Run `node tests/business-game-navigation.cjs` with Playwright Chromium to test same-origin navigation, repeated opening/closing, host fallback, and logout on three responsive sizes. Test game-specific mechanics separately.
