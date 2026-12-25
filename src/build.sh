#!/bin/sh
# joins the source files into the single page that gets published
cd "$(dirname "$0")"
{ cat head.html; echo '<style>'; cat old.css new.css; echo '</style>'; cat body.html data1.js data2.js games.js; sed '/^\/\/ ---------- views ----------$/,$d' core.js; cat tv.js; sed -n '/^\/\/ ---------- views ----------$/,$p' core.js; } > ../index.html
