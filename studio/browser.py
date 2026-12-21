"""Shared by the scripts in this folder."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DESIGNS = ROOT / 'plugins/handcraft-design/skills/design/designs'
PREMIUM = ROOT / 'plugins/handcraft-premium-design/skills/premium-design/designs'
sys.stdout.reconfigure(encoding='utf-8')
# Chrome by default; CHANNEL= (empty) uses the Chromium that comes with playwright
CHANNEL = os.environ.get('CHANNEL', 'chrome') or None
GPU = ['--use-angle=d3d11'] if sys.platform == 'win32' else ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
