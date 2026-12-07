#!/usr/bin/env bash
# Builds Zoi.app (universal: Apple Silicon + Intel), plus a .dmg and a .zip.
#   npm run app            → dist-mac/Zoi.app, dist-mac/Zoi-<version>-mac.dmg / .zip
# Needs only macOS and the Xcode Command Line Tools (xcode-select --install).
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"
APP_NAME="Zoi"
BUNDLE_ID="${ZOI_BUNDLE_ID:-app.zoi.mac}"   # PERMANENT: see the note at the top of macos/Zoi.swift
VERSION="$(node -p "require('./package.json').version")"
OUT="$ROOT/dist-mac"
APP="$OUT/$APP_NAME.app"
BUILD="$ROOT/.build-mac"

bold() { printf '\033[1m%s\033[0m\n' "$1"; }

[ "$(uname -s)" = "Darwin" ] || { echo "This builds a macOS app and only runs on macOS." >&2; exit 1; }
command -v swiftc >/dev/null || { echo "swiftc not found. Run: xcode-select --install" >&2; exit 1; }

rm -rf "$APP" "$BUILD"
mkdir -p "$BUILD" "$APP/Contents/MacOS" "$APP/Contents/Resources"

bold "1/4  Compiling (arm64 + x86_64)"
for arch in arm64 x86_64; do
  swiftc -O -target "$arch-apple-macosx12.0" -o "$BUILD/$APP_NAME-$arch" "$ROOT/macos/Zoi.swift"
done
lipo -create -output "$APP/Contents/MacOS/$APP_NAME" "$BUILD/$APP_NAME-arm64" "$BUILD/$APP_NAME-x86_64"

bold "2/4  Assembling the bundle"
cp -R "$ROOT/public" "$APP/Contents/Resources/web"
cp "$ROOT/macos/AppIcon.icns" "$APP/Contents/Resources/$APP_NAME.icns"
cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>$APP_NAME</string>
  <key>CFBundleDisplayName</key><string>$APP_NAME</string>
  <key>CFBundleExecutable</key><string>$APP_NAME</string>
  <key>CFBundleIdentifier</key><string>$BUNDLE_ID</string>
  <key>CFBundleIconFile</key><string>$APP_NAME</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.productivity</string>
  <key>NSHumanReadableCopyright</key><string>A world above the clouds.</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSSupportsAutomaticTermination</key><false/>
  <key>NSDocumentsFolderUsageDescription</key>
  <string>Zoi saves your data to a file in Documents/Zoi so it stays on this Mac, where you can see and back it up.</string>
  <key>NSDesktopFolderUsageDescription</key>
  <string>Zoi saves your data to the folder you chose.</string>
  <key>NSDownloadsFolderUsageDescription</key>
  <string>Zoi saves your data to the folder you chose.</string>
</dict>
</plist>
PLIST

bold "3/4  Signing (ad hoc)"
codesign --force --deep --sign - "$APP"
codesign --verify --deep --strict "$APP"

bold "4/4  Packaging"
STAGE="$BUILD/dmg"; mkdir -p "$STAGE"
cp -R "$APP" "$STAGE/"; ln -s /Applications "$STAGE/Applications"
rm -f "$OUT/$APP_NAME-$VERSION-mac.dmg" "$OUT/$APP_NAME-$VERSION-mac.zip"
hdiutil create -quiet -volname "$APP_NAME $VERSION" -srcfolder "$STAGE" -ov -format UDZO "$OUT/$APP_NAME-$VERSION-mac.dmg"
ditto -c -k --keepParent "$APP" "$OUT/$APP_NAME-$VERSION-mac.zip"
rm -rf "$BUILD"

printf '\n  %s\n  %s (%s)\n  %s\n' "$APP" "$OUT/$APP_NAME-$VERSION-mac.dmg" "$(du -h "$OUT/$APP_NAME-$VERSION-mac.dmg" | cut -f1)" "$OUT/$APP_NAME-$VERSION-mac.zip"
