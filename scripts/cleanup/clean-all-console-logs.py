#!/usr/bin/env python3
"""
Script universel pour nettoyer les console statements et les remplacer par le logger
"""
import re
import sys

def replace_console_logs(content):
    """Replace all console statements with logger calls"""

    # Patterns pour tous les types de console statements
    patterns = [
        # console.log("message", data) ou console.log('message', data)
        (r'console\.log\((["\'])([^"\']+)\1(?:,\s*(.+?))?\);',
         lambda m: f'log.debug(\'{m.group(2)}\'{", " + m.group(3) if m.group(3) else ""});'),

        # console.log(`message`) - template literals
        (r'console\.log\(`([^`]+)`\);',
         lambda m: f'log.debug(\'{m.group(1)}\');'),

        # console.error("message", error) ou console.error('message', error)
        (r'console\.error\((["\'])([^"\']+)\1(?:,\s*(.+?))?\);',
         lambda m: f'log.error(\'{m.group(2)}\'{", " + m.group(3) if m.group(3) else ""});'),

        # console.error(`message`)
        (r'console\.error\(`([^`]+)`\);',
         lambda m: f'log.error(\'{m.group(1)}\');'),

        # console.warn("message", data) ou console.warn('message', data)
        (r'console\.warn\((["\'])([^"\']+)\1(?:,\s*(.+?))?\);',
         lambda m: f'log.warn(\'{m.group(2)}\'{", " + m.group(3) if m.group(3) else ""});'),

        # console.warn(`message`)
        (r'console\.warn\(`([^`]+)`\);',
         lambda m: f'log.warn(\'{m.group(1)}\');'),

        # console.info("message", data) ou console.info('message', data)
        (r'console\.info\((["\'])([^"\']+)\1(?:,\s*(.+?))?\);',
         lambda m: f'log.info(\'{m.group(2)}\'{", " + m.group(3) if m.group(3) else ""});'),

        # console.info(`message`)
        (r'console\.info\(`([^`]+)`\);',
         lambda m: f'log.info(\'{m.group(1)}\');'),
    ]

    for pattern, replacement in patterns:
        content = re.sub(pattern, replacement, content, flags=re.MULTILINE)

    return content

def strip_prefix(text):
    """Remove common prefixes like [Settings], [OAuth Callback], etc."""
    # Supprimer les préfixes entre crochets au début
    text = re.sub(r'^\[[\w\s]+\]\s*', '', text)
    return text

def process_file(filename):
    """Process a single file"""
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remplacer les console statements
    new_content = replace_console_logs(content)

    # Supprimer les préfixes [Module] dans les messages
    # Ex: '[Settings] Loading data' -> 'Loading data'
    new_content = re.sub(
        r"log\.(debug|info|warn|error)\('(\[[\w\s]+\])\s*([^']+)'",
        lambda m: f"log.{m.group(1)}('{m.group(3)}'",
        new_content
    )

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(new_content)

    return True

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python clean-all-console-logs.py <file1> [file2] ...")
        sys.exit(1)

    for filename in sys.argv[1:]:
        try:
            process_file(filename)
            print(f"OK: {filename}")
        except Exception as e:
            print(f"ERROR: {filename} - {e}")
