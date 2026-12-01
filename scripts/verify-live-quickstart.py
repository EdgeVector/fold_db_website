"""Compare the deployed copy block and agent guide to the locally reviewed commands."""
from html.parser import HTMLParser
import json
from pathlib import Path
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


commands = json.loads(Path("src/quickstart.json").read_text())
page = Blocks()
page.feed(fetch(""))
guide = fetch("llms.txt")
for name, command in commands.items():
    if command not in page.blocks or command not in guide:
        raise SystemExit(f"The deployed website or agent guide differs at the {name} command")
