#!/usr/bin/env python3
"""
Script pour nettoyer les console statements et les remplacer par le logger
"""
import re
import sys

def replace_console_logs(content):
    """Replace all console statements with logger calls"""

    # Pattern pour capturer les console statements
    patterns = [
        # console.log("[Settings] message", data)
        (r'console\.log\("\[Settings\] ([^"]+)"(?:,\s*(.+?))?\);',
         lambda m: f'log.debug(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),

        # console.log('[Settings] message', data)
        (r"console\.log\('\[Settings\] ([^']+)'(?:,\s*(.+?))?\);",
         lambda m: f'log.debug(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),

        # console.log(`[Settings] message...`)
        (r'console\.log\(`\[Settings\] ([^`]+)`\);',
         lambda m: f'log.debug(\'{m.group(1)}\');'),

        # console.error("[Settings] message", error)
        (r'console\.error\("\[Settings\] ([^"]+)"(?:,\s*(.+?))?\);',
         lambda m: f'log.error(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),

        # console.error('[Settings] message', error)
        (r"console\.error\('\[Settings\] ([^']+)'(?:,\s*(.+?))?\);",
         lambda m: f'log.error(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),

        # console.warn("[Settings] message", data)
        (r'console\.warn\("\[Settings\] ([^"]+)"(?:,\s*(.+?))?\);',
         lambda m: f'log.warn(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),

        # console.warn('[Settings] message', data)
        (r"console\.warn\('\[Settings\] ([^']+)'(?:,\s*(.+?))?\);",
         lambda m: f'log.warn(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),

        # console.info("[Settings] message", data)
        (r'console\.info\("\[Settings\] ([^"]+)"(?:,\s*(.+?))?\);',
         lambda m: f'log.info(\'{m.group(1)}\'{", " + m.group(2) if m.group(2) else ""});'),
    ]

    for pattern, replacement in patterns:
        content = re.sub(pattern, replacement, content)

    return content

if __name__ == "__main__":
    filename = sys.argv[1] if len(sys.argv) > 1 else "src/components/SettingsPage.tsx"

    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = replace_console_logs(content)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(new_content)

    print(f"Cleaned console statements in {filename}")
