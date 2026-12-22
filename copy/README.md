# Companion homes · scripts and copy

[Villa Mesa Mariposa](houses/mesamariposa.md) · [Shared wording](shared.md) · [Review notes](review.md) · [Camera checks](framing.md)

[Houses](#houses) · [Offices](#offices) · [Pages](#pages) · [Interface](#interface) · [Videos](#videos) · [Tools](#tools) · [Archive](#archive)

890 tour stops · 360 social scripts · 107 ad cuts · 577 app stories

## How to edit

Refer to digital agents by their function ("the agent" or the app name). Do not give the device or agents personal names or personality traits in marketing copy. Keep the family members as the people who ask, decide and act.

1. Open a house, office or video below. In a Markdown editor, change the words after the pencil (✎) on one line. Keep the label, pencil and line breaks.
2. Follow a linked label to edit repeated wording once in [shared.md](shared.md). Keep variables like `{person}` intact. The copies beside linked labels show the current wording for context.
3. In the repository run `pnpm run copy:check` to review changes, then `pnpm run copy:apply` to update authored files. Use `-- --out "/path/to/folder"` for a separate review copy.
4. Rebuild the affected stories, ads, browser assets and portal. Run `pnpm run copy:export` to refresh the book, then `pnpm run copy:check`. Changes stay local until published.

Pages show the rendered text, metadata and accessibility labels. Generated views, catalog names, approved claims, the retired scripts and lines without a pencil are references. Edit the underlying script or listed source for those. Shared keys apply to matching authored wording. Video files need a new render after script edits.

## Refresh after edits

From the repository root, run these commands after applying changes. The camera bake recalculates timing. If the portal flags a stale image, refresh that image with the thumbnail or social image command it reports, then rebuild the portal.

```sh
pnpm run build
pnpm run story:validate -- --complete
pnpm run story:bake -- --all
pnpm run story:ads -- --manifest
pnpm run portal:build -- --strict-families --site-url https://codex-five-home-showcase.ci-virtual-home.pages.dev/
pnpm run story:copy -- dist --strict
pnpm run copy:export
pnpm run copy:check
```

The scripts use Python 3, Node.js and the project dependencies. Keep `.baseline.json` with this edition. A check reports pending edits before you apply them. Apply only a trusted copy. For an exported review folder, use the same `--out` path when refreshing that folder.

Tour times are estimates from the player. Scene links open the preview. The film list points to the numbered stops above it.

## Houses

36 files

- [Aurora Villa · Halvorsen](houses/aurora.md) · `aurora`
- [Black Tower Modern · Nguyen](houses/modernhome-nora.md) · `modernhome-nora`
- [Blue Dormer Cottage · Dekker](houses/onestory.md) · `onestory`
- [City One-Bedroom · Tehrani](houses/city-one-bed.md) · `city-one-bed`
- [Cocoon · Quintero](houses/cocoon.md) · `cocoon`
- [Corner Penthouse · Voss](houses/corner-penthouse.md) · `corner-penthouse`
- [Cute Starter Cottage · Nwachukwu](houses/cutestarter.md) · `cutestarter`
- [Epiphany · Haddad](houses/epiphany.md) · `epiphany`
- [Flowery Cottage · Tuala](houses/flowerycottage.md) · `flowerycottage`
- [Garden Flat · Penhallow](houses/garden-flat.md) · `garden-flat`
- [Garden Nook · Kamau](houses/gardennook.md) · `gardennook`
- [Grey Starter Cottage · Cardoso](houses/starter18k.md) · `starter18k`
- [Lake Cabin · Chaudhry](houses/lakecabin.md) · `lakecabin`
- [Mediterranean Villa · Kovacs](houses/mediterranean.md) · `mediterranean`
- [Modern Asymmetry House · Adeniran](houses/asymmetry.md) · `asymmetry`
- [Modern Pavilion · Rahimi](houses/modernhouse-nora.md) · `modernhouse-nora`
- [Modern Studio House · Moreau](houses/modernhouse1.md) · `modernhouse1`
- [New Eco House · Jankowski](houses/neweco.md) · `neweco`
- [Newcrest House · Petrov](houses/newcrest.md) · `newcrest`
- [Palm Knoll · Hwang](houses/palnknoll.md) · `palnknoll`
- [Payorote · Salazar](houses/payorote.md) · `payorote`
- [Riverbend Drive · Watanabe](houses/riverbend.md) · `riverbend`
- [Split-Level Family House · Brennan](houses/familyhouse-nora.md) · `familyhouse-nora`
- [Stone Gable House · Brennan](houses/bgfamily.md) · `bgfamily`
- [Sunny Home · Adler](houses/sunnyhome.md) · `sunnyhome`
- [The Mirage · Tesfaye](houses/mirage.md) · `mirage`
- [The Palms · Banerjee](houses/palms.md) · `palms`
- [Twin Gable House · Hovsepian](houses/bghouse-olcia.md) · `bghouse-olcia`
- [Two-Bedroom Flat · Steyn](houses/two-bed-flat.md) · `two-bed-flat`
- [Valley-View Villa · Gill](houses/valleyview.md) · `valleyview`
- [Vanilla House · Mbatha](houses/vanilla.md) · `vanilla`
- [Villa Mesa Mariposa · Iyer](houses/mesamariposa.md) · `mesamariposa`
- [Walk-up Duplex · Rademaker](houses/walkup-duplex.md) · `walkup-duplex`
- [Warehouse Loft · Valdivia](houses/studio-loft.md) · `studio-loft`
- [Winthrop Farmhouse · Brennan](houses/seraphine.md) · `seraphine`
- [Yellow Family Home · Whitaker](houses/familyhome.md) · `familyhome`

## Offices

8 files

- [Architecture practice · Lintel & Sill](offices/practice-townhouse.md) · `practice-townhouse`
- [Cargo bike lab · Pannierwell](offices/garage-lab.md) · `garage-lab`
- [Cinema software loft · Reelwick](offices/startup-loft.md) · `startup-loft`
- [Joinery yard · Hartnoll Joinery](offices/contractor-yard.md) · `contractor-yard`
- [Museum guide studio · Curatory](offices/dev-shop-unit.md) · `dev-shop-unit`
- [Print workshop · Gutterfold](offices/agency-printworks.md) · `agency-printworks`
- [Soil sensor lab · Loamfield](offices/hub-courtyard.md) · `hub-courtyard`
- [Wedding florist · Posy & Pail](offices/shop-backoffice.md) · `shop-backoffice`

## Pages

77 files

- [Page not found · Companion Intelligence](pages/404.md) · `404`
- [Find an app story · Companion Intelligence](pages/apps.md) · `apps`
- [The Adeniran family · Virtual homes · Companion Intelligence](pages/family-adeniran.md) · `family-adeniran`
- [The Adler family · Virtual homes · Companion Intelligence](pages/family-adler.md) · `family-adler`
- [The Banerjee family · Virtual homes · Companion Intelligence](pages/family-banerjee.md) · `family-banerjee`
- [The Brennan family of Hollin Cross · Virtual homes](pages/family-brennan-hollin.md) · `family-brennan-hollin`
- [The Brennan family of Merrow Ford · Virtual homes](pages/family-brennan-merrow.md) · `family-brennan-merrow`
- [The Brennan family of Wrenfield · Virtual homes](pages/family-brennan.md) · `family-brennan`
- [The Cardoso family · Virtual homes · Companion Intelligence](pages/family-cardoso.md) · `family-cardoso`
- [The Chaudhry family · Virtual homes · Companion Intelligence](pages/family-chaudhry.md) · `family-chaudhry`
- [The Dekker family · Virtual homes · Companion Intelligence](pages/family-dekker.md) · `family-dekker`
- [The Gill family · Virtual homes · Companion Intelligence](pages/family-gill.md) · `family-gill`
- [The Haddad family · Virtual homes · Companion Intelligence](pages/family-haddad.md) · `family-haddad`
- [The Halvorsen family · Virtual homes](pages/family-halvorsen.md) · `family-halvorsen`
- [The Hovsepian family · Virtual homes](pages/family-hovsepian.md) · `family-hovsepian`
- [The Hwang family · Virtual homes · Companion Intelligence](pages/family-hwang.md) · `family-hwang`
- [The Iyer family · Virtual homes · Companion Intelligence](pages/family-iyer.md) · `family-iyer`
- [The Jankowski family · Virtual homes](pages/family-jankowski.md) · `family-jankowski`
- [The Kamau family · Virtual homes · Companion Intelligence](pages/family-kamau.md) · `family-kamau`
- [The Kovacs family · Virtual homes · Companion Intelligence](pages/family-kovacs.md) · `family-kovacs`
- [The Mbatha family · Virtual homes · Companion Intelligence](pages/family-mbatha.md) · `family-mbatha`
- [The Moreau family · Virtual homes · Companion Intelligence](pages/family-moreau.md) · `family-moreau`
- [The Nguyen family · Virtual homes · Companion Intelligence](pages/family-nguyen.md) · `family-nguyen`
- [The Nwachukwu family · Virtual homes](pages/family-nwachukwu.md) · `family-nwachukwu`
- [The Penhallow family · Virtual homes](pages/family-penhallow.md) · `family-penhallow`
- [The Petrov family · Virtual homes · Companion Intelligence](pages/family-petrov.md) · `family-petrov`
- [The Quintero family · Virtual homes · Companion Intelligence](pages/family-quintero.md) · `family-quintero`
- [The Rademaker family · Virtual homes](pages/family-rademaker.md) · `family-rademaker`
- [The Rahimi family · Virtual homes · Companion Intelligence](pages/family-rahimi.md) · `family-rahimi`
- [The Salazar family · Virtual homes · Companion Intelligence](pages/family-salazar.md) · `family-salazar`
- [The Steyn family · Virtual homes · Companion Intelligence](pages/family-steyn.md) · `family-steyn`
- [The Tehrani family · Virtual homes · Companion Intelligence](pages/family-tehrani.md) · `family-tehrani`
- [The Tesfaye family · Virtual homes · Companion Intelligence](pages/family-tesfaye.md) · `family-tesfaye`
- [The Tuala family · Virtual homes · Companion Intelligence](pages/family-tuala.md) · `family-tuala`
- [The Valdivia family · Virtual homes · Companion Intelligence](pages/family-valdivia.md) · `family-valdivia`
- [The Voss family · Virtual homes · Companion Intelligence](pages/family-voss.md) · `family-voss`
- [The Watanabe family · Virtual homes · Companion Intelligence](pages/family-watanabe.md) · `family-watanabe`
- [The Whitaker family · Virtual homes · Companion Intelligence](pages/family-whitaker.md) · `family-whitaker`
- [Modern Asymmetry House · Virtual homes](pages/homes-asymmetry.md) · `homes-asymmetry`
- [Aurora Villa · Virtual homes · Companion Intelligence](pages/homes-aurora.md) · `homes-aurora`
- [Stone Gable House · Virtual homes · Companion Intelligence](pages/homes-bgfamily.md) · `homes-bgfamily`
- [Twin Gable House · Virtual homes · Companion Intelligence](pages/homes-bghouse-olcia.md) · `homes-bghouse-olcia`
- [City One-Bedroom · Virtual homes · Companion Intelligence](pages/homes-city-one-bed.md) · `homes-city-one-bed`
- [Cocoon · Virtual homes · Companion Intelligence](pages/homes-cocoon.md) · `homes-cocoon`
- [Corner Penthouse · Virtual homes · Companion Intelligence](pages/homes-corner-penthouse.md) · `homes-corner-penthouse`
- [Cute Starter Cottage · Virtual homes](pages/homes-cutestarter.md) · `homes-cutestarter`
- [Epiphany · Virtual homes · Companion Intelligence](pages/homes-epiphany.md) · `homes-epiphany`
- [Yellow Family Home · Virtual homes · Companion Intelligence](pages/homes-familyhome.md) · `homes-familyhome`
- [Split-Level Family House · Virtual homes](pages/homes-familyhouse-nora.md) · `homes-familyhouse-nora`
- [Flowery Cottage · Virtual homes · Companion Intelligence](pages/homes-flowerycottage.md) · `homes-flowerycottage`
- [Garden Flat · Virtual homes · Companion Intelligence](pages/homes-garden-flat.md) · `homes-garden-flat`
- [Garden Nook · Virtual homes · Companion Intelligence](pages/homes-gardennook.md) · `homes-gardennook`
- [Lake Cabin · Virtual homes · Companion Intelligence](pages/homes-lakecabin.md) · `homes-lakecabin`
- [Mediterranean Villa · Virtual homes · Companion Intelligence](pages/homes-mediterranean.md) · `homes-mediterranean`
- [Villa Mesa Mariposa · Virtual homes · Companion Intelligence](pages/homes-mesamariposa.md) · `homes-mesamariposa`
- [The Mirage · Virtual homes · Companion Intelligence](pages/homes-mirage.md) · `homes-mirage`
- [Black Tower Modern · Virtual homes · Companion Intelligence](pages/homes-modernhome-nora.md) · `homes-modernhome-nora`
- [Modern Pavilion · Virtual homes · Companion Intelligence](pages/homes-modernhouse-nora.md) · `homes-modernhouse-nora`
- [Modern Studio House · Virtual homes · Companion Intelligence](pages/homes-modernhouse1.md) · `homes-modernhouse1`
- [Newcrest House · Virtual homes · Companion Intelligence](pages/homes-newcrest.md) · `homes-newcrest`
- [New Eco House · Virtual homes · Companion Intelligence](pages/homes-neweco.md) · `homes-neweco`
- [Blue Dormer Cottage · Virtual homes · Companion Intelligence](pages/homes-onestory.md) · `homes-onestory`
- [The Palms · Virtual homes · Companion Intelligence](pages/homes-palms.md) · `homes-palms`
- [Palm Knoll · Virtual homes · Companion Intelligence](pages/homes-palnknoll.md) · `homes-palnknoll`
- [Payorote · Virtual homes · Companion Intelligence](pages/homes-payorote.md) · `homes-payorote`
- [Riverbend Drive · Virtual homes · Companion Intelligence](pages/homes-riverbend.md) · `homes-riverbend`
- [Winthrop Farmhouse · Virtual homes · Companion Intelligence](pages/homes-seraphine.md) · `homes-seraphine`
- [Grey Starter Cottage · Virtual homes](pages/homes-starter18k.md) · `homes-starter18k`
- [Warehouse Loft · Virtual homes · Companion Intelligence](pages/homes-studio-loft.md) · `homes-studio-loft`
- [Sunny Home · Virtual homes · Companion Intelligence](pages/homes-sunnyhome.md) · `homes-sunnyhome`
- [Two-Bedroom Flat · Virtual homes · Companion Intelligence](pages/homes-two-bed-flat.md) · `homes-two-bed-flat`
- [Valley-View Villa · Virtual homes · Companion Intelligence](pages/homes-valleyview.md) · `homes-valleyview`
- [Vanilla House · Virtual homes · Companion Intelligence](pages/homes-vanilla.md) · `homes-vanilla`
- [Walk-up Duplex · Virtual homes · Companion Intelligence](pages/homes-walkup-duplex.md) · `homes-walkup-duplex`
- [UnCloud your life · Companion Homes](pages/index.md) · `index`
- [Virtual homes player · Companion Intelligence](pages/room-creator.md) · `room-creator`
- [Explore the offices · Companion Intelligence](pages/workplace.md) · `workplace`

## Interface

12 files

- [App stories and episodes](interface/app-stories-and-episodes.md) · `app-stories-and-episodes`
- [Campaign language and disclosures](interface/disclosures.md) · `disclosures`
- [Editor and shot controls](interface/editor-and-shot-controls.md) · `editor-and-shot-controls`
- [Film cards and captions](interface/film-cards-and-captions.md) · `film-cards-and-captions`
- [Gallery and directory](interface/gallery-and-directory.md) · `gallery-and-directory`
- [Home viewer](interface/home-viewer.md) · `home-viewer`
- [Interactive demos](interface/interactive-demos.md) · `interactive-demos`
- [Site templates](interface/site-templates.md) · `site-templates`
- [Social and promotional copy](interface/social-and-promotional-copy.md) · `social-and-promotional-copy`
- [Tour player](interface/tour-player.md) · `tour-player`
- [Video inserts and credits](interface/video-inserts-and-credits.md) · `video-inserts-and-credits`
- [Workplaces](interface/workplaces.md) · `workplaces`

## Videos

50 files

- [Aurora Villa · 01 · Home Assistant](videos/aurora-01-home-assistant.md) · `aurora-01-home-assistant`
- [Aurora Villa · 02 · Twenty](videos/aurora-02-twenty.md) · `aurora-02-twenty`
- [Aurora Villa · 03 · Stirling-PDF](videos/aurora-03-stirling-pdf.md) · `aurora-03-stirling-pdf`
- [Aurora Villa · 04 · Mealie](videos/aurora-04-mealie.md) · `aurora-04-mealie`
- [Aurora Villa · 05 · Spliit](videos/aurora-05-spliit.md) · `aurora-05-spliit`
- [Aurora Villa · 06 · Forgejo](videos/aurora-06-forgejo.md) · `aurora-06-forgejo`
- [Aurora Villa · 07 · Solidtime](videos/aurora-07-solidtime.md) · `aurora-07-solidtime`
- [Aurora Villa · 08 · Radicale](videos/aurora-08-radicale.md) · `aurora-08-radicale`
- [Aurora Villa · 09 · n8n](videos/aurora-09-n8n.md) · `aurora-09-n8n`
- [Aurora Villa · 10 · Rallly](videos/aurora-10-rallly.md) · `aurora-10-rallly`
- [Lake Cabin · 01 · Frigate](videos/lakecabin-01-frigate.md) · `lakecabin-01-frigate`
- [Lake Cabin · 02 · Immich](videos/lakecabin-02-immich.md) · `lakecabin-02-immich`
- [Lake Cabin · 03 · Navidrome](videos/lakecabin-03-navidrome.md) · `lakecabin-03-navidrome`
- [Lake Cabin · 04 · Grocy](videos/lakecabin-04-grocy.md) · `lakecabin-04-grocy`
- [Lake Cabin · 05 · Tandoor Recipes](videos/lakecabin-05-tandoor.md) · `lakecabin-05-tandoor`
- [Lake Cabin · 06 · Gitea](videos/lakecabin-06-gitea.md) · `lakecabin-06-gitea`
- [Lake Cabin · 07 · Syncthing](videos/lakecabin-07-syncthing.md) · `lakecabin-07-syncthing`
- [Lake Cabin · 08 · Open WebUI](videos/lakecabin-08-open-webui.md) · `lakecabin-08-open-webui`
- [Lake Cabin · 09 · Jellyfin](videos/lakecabin-09-jellyfin.md) · `lakecabin-09-jellyfin`
- [Lake Cabin · 10 · AdventureLog](videos/lakecabin-10-adventurelog.md) · `lakecabin-10-adventurelog`
- [Villa Mesa Mariposa · 01 · AudioMass](videos/mesamariposa-01-audiomass.md) · `mesamariposa-01-audiomass`
- [Villa Mesa Mariposa · 02 · LibreTranslate](videos/mesamariposa-02-libretranslate.md) · `mesamariposa-02-libretranslate`
- [Villa Mesa Mariposa · 03 · HomeHub](videos/mesamariposa-03-homehub.md) · `mesamariposa-03-homehub`
- [Villa Mesa Mariposa · 04 · Obsidian](videos/mesamariposa-04-obsidian.md) · `mesamariposa-04-obsidian`
- [Villa Mesa Mariposa · 05 · Nextcloud](videos/mesamariposa-05-nextcloud.md) · `mesamariposa-05-nextcloud`
- [Villa Mesa Mariposa · 06 · mStream](videos/mesamariposa-06-mstream.md) · `mesamariposa-06-mstream`
- [Villa Mesa Mariposa · 07 · PhotoPrism](videos/mesamariposa-07-photoprism.md) · `mesamariposa-07-photoprism`
- [Villa Mesa Mariposa · 08 · VaultWarden](videos/mesamariposa-08-vaultwarden.md) · `mesamariposa-08-vaultwarden`
- [Villa Mesa Mariposa · 09 · Donetick](videos/mesamariposa-09-donetick.md) · `mesamariposa-09-donetick`
- [Villa Mesa Mariposa · 10 · Jitsi Meet](videos/mesamariposa-10-jitsi.md) · `mesamariposa-10-jitsi`
- [Warehouse Loft · 01 · ComfyUI](videos/studio-loft-01-comfyui.md) · `studio-loft-01-comfyui`
- [Warehouse Loft · 02 · Penpot](videos/studio-loft-02-penpot.md) · `studio-loft-02-penpot`
- [Warehouse Loft · 03 · Inkscape](videos/studio-loft-03-inkscape.md) · `studio-loft-03-inkscape`
- [Warehouse Loft · 04 · tldraw](videos/studio-loft-04-tldraw.md) · `studio-loft-04-tldraw`
- [Warehouse Loft · 05 · Baserow](videos/studio-loft-05-baserow.md) · `studio-loft-05-baserow`
- [Warehouse Loft · 06 · Postiz](videos/studio-loft-06-postiz.md) · `studio-loft-06-postiz`
- [Warehouse Loft · 07 · Invoice Ninja](videos/studio-loft-07-invoice-ninja.md) · `studio-loft-07-invoice-ninja`
- [Warehouse Loft · 08 · Docuseal](videos/studio-loft-08-docuseal.md) · `studio-loft-08-docuseal`
- [Warehouse Loft · 09 · Linkwarden](videos/studio-loft-09-linkwarden.md) · `studio-loft-09-linkwarden`
- [Warehouse Loft · 10 · Ghost](videos/studio-loft-10-ghost.md) · `studio-loft-10-ghost`
- [Winthrop Farmhouse · 01 · Paperless-ngx](videos/seraphine-01-paperless.md) · `seraphine-01-paperless`
- [Winthrop Farmhouse · 02 · HomeBox](videos/seraphine-02-homebox.md) · `seraphine-02-homebox`
- [Winthrop Farmhouse · 03 · Habitica](videos/seraphine-03-habitica.md) · `seraphine-03-habitica`
- [Winthrop Farmhouse · 04 · BookStack](videos/seraphine-04-bookstack.md) · `seraphine-04-bookstack`
- [Winthrop Farmhouse · 05 · BookLore](videos/seraphine-05-booklore.md) · `seraphine-05-booklore`
- [Winthrop Farmhouse · 06 · Audiobookshelf](videos/seraphine-06-audiobookshelf.md) · `seraphine-06-audiobookshelf`
- [Winthrop Farmhouse · 07 · Karakeep](videos/seraphine-07-karakeep.md) · `seraphine-07-karakeep`
- [Winthrop Farmhouse · 08 · Memos](videos/seraphine-08-memos.md) · `seraphine-08-memos`
- [Winthrop Farmhouse · 09 · Miniflux](videos/seraphine-09-miniflux.md) · `seraphine-09-miniflux`
- [Winthrop Farmhouse · 10 · Baikal](videos/seraphine-10-baikal.md) · `seraphine-10-baikal`

## Tools

3 files

- [FloorplanGraph Demo · HouseSpec → graph → mitred walls](tools/floorplan-graph-demo.md) · `floorplan-graph-demo`
- [Uncloud Stories · Screening room](tools/scripts-film-review-uncloud.md) · `scripts-film-review-uncloud`
- [Virtual home shots · Companion Intelligence](tools/video-houses-index.md) · `video-houses-index`

## Archive

30 files

- [asymmetry · Lindqvist-Abara](archive/lindqvist-abara.md) · `lindqvist-abara`
- [aurora · Vance-Takahashi](archive/vance-takahashi.md) · `vance-takahashi`
- [bgfamily · Nowak-Pillai](archive/nowak-pillai.md) · `nowak-pillai`
- [bghouse-olcia · Dufresne](archive/dufresne.md) · `dufresne`
- [cocoon · Oyelaran-Brandt](archive/oyelaran-brandt.md) · `oyelaran-brandt`
- [cutestarter · Castellanos](archive/castellanos.md) · `castellanos`
- [epiphany · Whitlock-Mensah](archive/whitlock-mensah.md) · `whitlock-mensah`
- [familyhome · Eriksen-Bautista](archive/eriksen-bautista.md) · `eriksen-bautista`
- [familyhouse-nora · Kowalczyk-Ferreira](archive/kowalczyk-ferreira.md) · `kowalczyk-ferreira`
- [flowerycottage · Ashworth](archive/ashworth.md) · `ashworth`
- [gardennook · Nakamura-Oduya](archive/nakamura-oduya.md) · `nakamura-oduya`
- [lakecabin · Ibarra-Holm](archive/ibarra-holm.md) · `ibarra-holm`
- [mediterranean · Karimi-Santos](archive/karimi-santos.md) · `karimi-santos`
- [mesamariposa · Delgado-Park](archive/delgado-park.md) · `delgado-park`
- [mirage · Chowdhury-Osei](archive/chowdhury-osei.md) · `chowdhury-osei`
- [modernhome-nora · Aguirre-Lund](archive/aguirre-lund.md) · `aguirre-lund`
- [modernhouse-nora · Okonkwo-Reid](archive/okonkwo-reid.md) · `okonkwo-reid`
- [modernhouse1 · Tran-McAllister](archive/tran-mcallister.md) · `tran-mcallister`
- [newcrest · Papadakis-Roy](archive/papadakis-roy.md) · `papadakis-roy`
- [neweco · Vasquez-Nilsen](archive/vasquez-nilsen.md) · `vasquez-nilsen`
- [onestory · Bellamy-Nwosu](archive/bellamy-nwosu.md) · `bellamy-nwosu`
- [palms · Ferrante-Oyelowo](archive/ferrante-oyelowo.md) · `ferrante-oyelowo`
- [palnknoll · Adeyemi-Castro](archive/adeyemi-castro.md) · `adeyemi-castro`
- [payorote · Keane](archive/keane.md) · `keane`
- [riverbend · Mbeki-Fontaine](archive/mbeki-fontaine.md) · `mbeki-fontaine`
- [seraphine · Lacroix-Adebayo](archive/lacroix-adebayo.md) · `lacroix-adebayo`
- [starter18k · Ramos-Whitfield](archive/ramos-whitfield.md) · `ramos-whitfield`
- [sunnyhome · Yilmaz-Hartmann](archive/yilmaz-hartmann.md) · `yilmaz-hartmann`
- [valleyview · Mahlangu-Engstrom](archive/mahlangu-engstrom.md) · `mahlangu-engstrom`
- [vanilla · Ochieng-Sorensen](archive/ochieng-sorensen.md) · `ochieng-sorensen`
