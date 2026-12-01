"""Compare the deployed install guide and agent guide to the reviewed commands."""
from html.parser import HTMLParser
import json
import os
import sys
import time
from urllib.error import URLError
from urllib.request import urlopen


class Blocks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.blocks = []
        self.block = None

    def handle_starttag(self, tag, attrs):
        if tag == "pre":
            self.block = []

    def handle_data(self, data):
        if self.block is not None:
            self.block.append(data)

    def handle_endtag(self, tag):
        if tag == "pre" and self.block is not None:
            self.blocks.append("".join(self.block).strip())
            self.block = None


def fetch(path):
    with urlopen(f"https://thelastdb.com/{path}", timeout=30) as response:
        return response.read().decode()


commands = json.loads(sys.argv[1])
# The deployment worker may still be publishing the main build.
deadline = time.monotonic() + (480 if os.environ.get("WAIT_FOR_PUBLICATION") == "true" else 0)
while True:
    try:
        page = Blocks()
        page.feed(fetch("docs/install"))
        guide = fetch("llms.txt")
        missing = [name for name, command in commands.items() if command not in page.blocks or command not in guide]
        if not missing:
            break
        detail = "The deployed install guide or agent guide differs at " + ", ".join(missing)
    except (URLError, TimeoutError) as error:
        detail = f"Unable to read the deployed quickstart: {error}"
    if time.monotonic() >= deadline:
        raise SystemExit(detail)
    time.sleep(20)
