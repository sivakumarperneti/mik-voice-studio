#!/usr/bin/env python3
"""
MIK voice studio — Native Linux Desktop Launcher (GTK3 + WebKit2)
Starts the local REST API server on 127.0.0.1:8787 in the background and opens
MIK voice studio in a crisp native desktop window.
"""

from __future__ import annotations

import os
import sys
import threading
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

import server as mik_server  # noqa: E402


def launch_gtk(url: str, icon_path: Path) -> bool:
    try:
        import gi
        gi.require_version("Gtk", "3.0")
        try:
            gi.require_version("WebKit2", "4.1")
        except ValueError:
            gi.require_version("WebKit2", "4.0")
        from gi.repository import Gtk, WebKit2
    except Exception:
        return False

    win = Gtk.Window(title="MIK voice studio")
    win.set_default_size(1420, 880)
    win.set_position(Gtk.WindowPosition.CENTER)
    if icon_path.exists():
        try:
            win.set_icon_from_file(str(icon_path))
        except Exception:
            pass

    settings = WebKit2.Settings()
    settings.set_enable_javascript(True)
    settings.set_enable_webaudio(True)
    settings.set_enable_media_stream(True)
    try:
        settings.set_media_playback_requires_user_gesture(False)
    except Exception:
        pass
    try:
        settings.set_enable_mediasource(True)
    except Exception:
        pass
    try:
        settings.set_enable_media(True)
    except Exception:
        pass
    settings.set_enable_developer_extras(bool(os.environ.get("MIK_DEBUG")))

    view = WebKit2.WebView.new_with_settings(settings)
    view.load_uri(url)
    win.add(view)
    win.connect("destroy", Gtk.main_quit)
    win.show_all()
    Gtk.main()
    return True


def main() -> None:
    port = int(os.environ.get("MIK_PORT", "8787"))
    httpd, bound_port = mik_server.run_server("127.0.0.1", port)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    url = f"http://127.0.0.1:{bound_port}/"
    icon_path = ROOT_DIR / "assets" / "icon.png"

    print(f"MIK voice studio running at {url}")
    if "--headless" in sys.argv:
        try:
            thread.join()
        except KeyboardInterrupt:
            pass
    else:
        opened = launch_gtk(url, icon_path)
        if not opened:
            print("GTK3/WebKit2 unavailable; opening default web browser.")
            webbrowser.open(url)
            try:
                thread.join()
            except KeyboardInterrupt:
                pass

    httpd.shutdown()
    httpd.server_close()


if __name__ == "__main__":
    main()
