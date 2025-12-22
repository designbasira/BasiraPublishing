#!/usr/bin/env python3
"""
Script pour remplacer les console statements avec template literals
"""
import re
import sys

def replace_template_literals(content):
    """Replace console statements with template literals"""

    # Pattern pour console.log avec template literals
    # Ex: console.log(`Message ${var}`, { data });
    patterns = [
        # console.log(`...${...}...`, data)
        (r"console\.log\(`([^`]+)`(?:,\s*(.+?))?\);",
         lambda m: f"log.debug('{m.group(1)}'{', ' + m.group(2) if m.group(2) else ''});"),

        # console.error(`...${...}...`, error)
        (r"console\.error\(`([^`]+)`(?:,\s*(.+?))?\);",
         lambda m: f"log.error('{m.group(1)}'{', ' + m.group(2) if m.group(2) else ''});"),

        # console.warn(`...${...}...`, data)
        (r"console\.warn\(`([^`]+)`(?:,\s*(.+?))?\);",
         lambda m: f"log.warn('{m.group(1)}'{', ' + m.group(2) if m.group(2) else ''});"),

        # console.info(`...${...}...`, data)
        (r"console\.info\(`([^`]+)`(?:,\s*(.+?))?\);",
         lambda m: f"log.info('{m.group(1)}'{', ' + m.group(2) if m.group(2) else ''});"),
    ]

    for pattern, replacement in patterns:
        content = re.sub(pattern, replacement, content, flags=re.MULTILINE)

    return content

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python fix-template-literals.py <file>")
        sys.exit(1)

    filename = sys.argv[1]

    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = replace_template_literals(content)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(new_content)

    print(f"OK: {filename}")
