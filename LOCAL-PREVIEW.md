# Ferrofluid website preview

Run the website locally with the same routes and content as the production build.

The identity is text-only LastDB, with no graphic logo. Prism lighting anchors
the site: teal and rose reflections on black metal. Inner sections add a small
lighting shift: mint/lilac in Explore, violet/cyan in Developers, pearl/ice in
Docs, sage/rose in Apps, warm copper in Journal, mist/lilac in Search, and
blue/violet in Cloud. About and Capabilities have related soft variations.
Nested pages share their section's light, including the Cloud policies.
The lighting comparison and its query-string overrides have been removed.

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Open http://127.0.0.1:4173/. Rebuild and refresh after edits. The build includes
all public routes, the interactive guide, and the local website search index.
External source links, downloads, and the signed public app registry still use
their real destinations. The preview does not connect to a local LastDB node.
Analytics and error reporting are disabled on loopback hosts.

The landing-page liquid animates automatically and follows the cursor with
one-third of the original magnetic pull. Pause surface stops its traveling
motion. Reduced-motion preferences show a still surface with a Change surface
button. Inner pages use a greatly enlarged, blurred version of the Prism surface.
A supported browser zooms between the hero and background on navigation.
The background runs at low resolution with traveling spikes and a gentle camera
drift that keeps the blurred reflections moving. Its clock runs at 0.4/3 of the
hero speed, one-third of the previous background speed. It ignores the pointer and can
be paused. Reduced-motion preferences keep it still and skip the zoom.
Leaving a surface disposes of its rendering resources.
Between sections, reflected colours ease into their new values over roughly
1.5 seconds without restarting the liquid or camera. Paused and reduced-motion
backgrounds change lighting immediately, without an animated transition.

Shared colours, fonts, and material lighting live in public/site.css. The
rendering module is src/lib/ferrofluid.js; its React owner is
src/components/Ferrofluid.jsx. The guide retains its existing content and source
review date; this design preview does not represent a new source review.

Explore now lives inside the same React site shell as Docs, Apps, and Cloud.
The main navigation stays above a separate Explore row for Layers, Guided
stories, and guide search. Existing guide hash links still work, including
browser back/forward. The source-reviewed files load on demand; leaving Explore
removes its event listeners and closes its search dialog.

The content pass keeps the short landing page and gives the inner pages distinct
roles: About explains the product, Explore explains the architecture, Developer
starts with an app checkout, Docs covers operations, and Apps leads with the live
catalog. Cloud setup and billing commands live with backup/recovery. Journal
summaries are shorter; article bodies and dates are unchanged. Current task
guides rank above similarly relevant historical articles in site search.
The app catalog uses one compact horizontal row per app: name, summary, and
release badges. Click the row (or use Enter/Space) to reveal its install command
and details; click again to close it. Narrow screens stack each app's content;
filters and the optional table view remain.
The catalog reads the signed V2 envelope and shows direct dependency version
ranges in each app's details. Catalog V2 still targets App API v1. Current
listings come from `apps`; historical `releases` do not become duplicate rows.

The Journal post “One Database, Two Layers of Permission” explains
the unified database and grant model with two monochrome figures. Its source
notes pin the LastDB review to 11104cccf (December 4, 2026); this is not a new
review of the whole guide or a verification of the deployed cloud release.

The existing installation and API commands were reorganized, not executed against
this Mac. A local site build and browser review are not a fresh hosted-Mac
installation qualification. Required CI runs the documented install and upgrade
paths on fresh hosted Apple Silicon Macs before changes can merge.
