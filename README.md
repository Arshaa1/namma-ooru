# Namma Ooru

A private 3D village life game for two, played from two phones. Free, static, no app store, no build step.

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000
Add `?demo` to the URL to walk around with a pretend partner.

## Play online
Hosted on GitHub Pages (branch `main`, root folder).
In the game, tap Play together. One phone makes a 5-letter code, the other types it or opens the link. This is needed only once; afterwards the two phones find each other (PeerJS / WebRTC, peer to peer).

## Where things are
- `index.html`, `style.css`: the page and its panels
- `js/`: the game (`main.js` starts everything)
- `models/`, `textures/`, `img/`, `audio/`: what the game shows and plays
- `lib/`: three.js (MIT) and PeerJS (MIT)
- `ASSETS.md`: where every model, picture and sound comes from, and its licence
- `CLOUD_SETUP.md`: notes for an online save, not in use now
