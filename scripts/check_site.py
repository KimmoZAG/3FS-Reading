import tomllib
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.duplicates = set()
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicates.add(element_id)
            self.ids.add(element_id)
        for attribute in ("href", "src"):
            if attrs.get(attribute):
                self.links.append((self.getpos()[0], attrs[attribute]))


def check_site():
    repo = Path(__file__).resolve().parents[1]
    project = tomllib.loads((repo / "zensical.toml").read_text(encoding="utf-8"))["project"]
    site = (repo / project["site_dir"]).resolve()
    site_url = project["site_url"]
    base = urlsplit(site_url)
    if not all((site / file).is_file() for file in ("index.html", "search.json")):
        raise SystemExit("Build the site with Zensical before checking it.")

    pages = {}
    errors = []
    for path in sorted(site.rglob("*.html")):
        page = Page()
        page.feed(path.read_text(encoding="utf-8"))
        page.close()
        pages[path] = page
        for element_id in sorted(page.duplicates):
            errors.append(f"{path.relative_to(site)}: duplicate ID {element_id}")

    for path, page in pages.items():
        relative = path.relative_to(site).as_posix()
        page_url = urljoin(site_url, relative)
        for line, link in page.links:
            reference = urlsplit(link)
            resolved = urlsplit(urljoin(page_url, link))
            if (resolved.scheme, resolved.netloc) != (base.scheme, base.netloc):
                continue
            if not resolved.path.startswith(base.path):
                if not (reference.scheme or reference.netloc):
                    errors.append(f"{relative}:{line}: link leaves the Pages project: {link}")
                continue
            target = (site / unquote(resolved.path.removeprefix(base.path))).resolve()
            if target.is_dir():
                target /= "index.html"
            if not target.is_relative_to(site) or not target.is_file():
                errors.append(f"{relative}:{line}: missing site file: {link}")
            elif target in pages and resolved.fragment and unquote(resolved.fragment) not in pages[target].ids:
                errors.append(f"{relative}:{line}: missing section: {link}")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(pages)} built pages, their local links, assets and anchors.")


if __name__ == "__main__":
    check_site()
