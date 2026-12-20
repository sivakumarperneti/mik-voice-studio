#!/usr/bin/env bash
set -euo pipefail

APP_ID="mik-voice-studio"
VERSION="1.5.0"
ARCH="all"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BUILD_DIR="$ROOT_DIR/build/deb_pkg"
OUT_DEB="$ROOT_DIR/dist/${APP_ID}_${VERSION}_${ARCH}.deb"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/DEBIAN"
mkdir -p "$BUILD_DIR/usr/share/$APP_ID"
mkdir -p "$BUILD_DIR/usr/bin"
mkdir -p "$BUILD_DIR/usr/share/applications"
mkdir -p "$BUILD_DIR/usr/share/icons/hicolor/256x256/apps"
mkdir -p "$ROOT_DIR/dist"

# Copy application files
cp "$ROOT_DIR/index.html" "$ROOT_DIR/styles.css" "$ROOT_DIR/README.md" "$BUILD_DIR/usr/share/$APP_ID/"
cp -r "$ROOT_DIR/js" "$ROOT_DIR/assets" "$ROOT_DIR/docs" "$BUILD_DIR/usr/share/$APP_ID/"
mkdir -p "$BUILD_DIR/usr/share/$APP_ID/linux"
cp "$ROOT_DIR/linux/server.py" "$ROOT_DIR/linux/desktop_app.py" "$BUILD_DIR/usr/share/$APP_ID/linux/"
chmod 755 "$BUILD_DIR/usr/share/$APP_ID/linux/server.py" "$BUILD_DIR/usr/share/$APP_ID/linux/desktop_app.py"

# Install icon
cp "$ROOT_DIR/assets/icon.png" "$BUILD_DIR/usr/share/icons/hicolor/256x256/apps/${APP_ID}.png"

# Desktop launcher binary
cat > "$BUILD_DIR/usr/bin/mik-voice-studio" <<'EOF'
#!/usr/bin/env bash
exec python3 /usr/share/mik-voice-studio/linux/desktop_app.py "$@"
EOF
chmod 755 "$BUILD_DIR/usr/bin/mik-voice-studio"

# Headless REST API server binary
cat > "$BUILD_DIR/usr/bin/mik-voice-server" <<'EOF'
#!/usr/bin/env bash
exec python3 /usr/share/mik-voice-studio/linux/server.py "$@"
EOF
chmod 755 "$BUILD_DIR/usr/bin/mik-voice-server"

# Desktop entry
cat > "$BUILD_DIR/usr/share/applications/${APP_ID}.desktop" <<'EOF'
[Desktop Entry]
Name=MIK voice studio
GenericName=Andhra Telugu TTS Studio
Comment=95 Andhra-style Telugu village & studio voices with 10 modulations and REST API
Exec=/usr/bin/mik-voice-studio
Icon=mik-voice-studio
Terminal=false
Type=Application
Categories=AudioVideo;Audio;Development;
Keywords=TTS;Telugu;Voice;Studio;MIK;Audio;
StartupNotify=true
EOF

# DEBIAN/control
cat > "$BUILD_DIR/DEBIAN/control" <<EOF
Package: ${APP_ID}
Version: ${VERSION}
Section: sound
Priority: optional
Architecture: ${ARCH}
Depends: python3 (>= 3.8), python3-gi, gir1.2-gtk-3.0, gir1.2-webkit2-4.1 | gir1.2-webkit2-4.0, ffmpeg
Recommends: espeak-ng
Maintainer: Shiva Perneti <sivakumarperneti@gmail.com>
Description: MIK voice studio — Andhra Telugu Character TTS & Integration Console
 Personal studio text-to-speech application featuring 95 distinct Andhra-style
 Telugu character voices across 16 age/gender categories (child 8-10 yrs through
 70+ grandfather/grandmother, students, married couples, and separate middle-aged
 personas), each with 10 expressive voice modulations and a local REST API server.
EOF

# DEBIAN/postinst
cat > "$BUILD_DIR/DEBIAN/postinst" <<'EOF'
#!/bin/sh
set -e
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database -q /usr/share/applications || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -q -t -f /usr/share/icons/hicolor || true
fi
exit 0
EOF
chmod 755 "$BUILD_DIR/DEBIAN/postinst"

# Build package
dpkg-deb --build --root-owner-group "$BUILD_DIR" "$OUT_DEB"
rm -rf "$ROOT_DIR/build"

echo "Built Linux installer: $OUT_DEB"
ls -lh "$OUT_DEB"
