#!/bin/sh
# joins the source files into the single page that gets published
cd "$(dirname "$0")"
{ cat head.html; echo '<style>'; cat old.css new.css look.css show.css naughty.css showfx.css; echo '</style>'; cat body.html qr.js pics.js pics2.js data1.js data2.js data3.js data4.js data5.js data6.js games.js icons.js hero.js; sed '/^\/\/ ---------- views ----------$/,$d' core.js; cat sound.js fx.js chars.js; cat tv.js net.js party.js cards.js cards2.js cards3.js cards4.js naughty.js party2.js party3.js nlfx.js room.js show.js showfx.js; sed -n '/^\/\/ ---------- views ----------$/,$p' core.js; } > ../index.html
