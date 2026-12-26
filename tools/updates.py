"""Refresh public links at build time. Never include third-party HTML."""
from concurrent.futures import ThreadPoolExecutor
from datetime import timezone
from email.utils import parsedate_to_datetime
import json
from pathlib import Path
from urllib.request import Request, urlopen
from xml.etree import ElementTree

projects = ['osint-timeline', 'ouamuamua', 'dow-ufo-archive', 'browsers-antidetect',
            'awesome-ats', 'fbclid-decoder']


def read(url):
    req = Request(url, headers={'User-Agent': 'OSINTech-Portfolio/1.0'})
    with urlopen(req, timeout=12) as response:
        return response.read(2_000_000)


def articles(host):
    source = 'https://' + host + '/'
    feed = 'rss.xml' if host.startswith('timeline.') else 'feed'
    for item in ElementTree.fromstring(read(source + feed)).findall('channel/item'):
        link = item.findtext('link', '')
        if not link.startswith(source):
            continue
        title = item.findtext('title', '').strip()
        if feed == 'rss.xml':
            title += ' · ' + item.findtext('description', '')[:75]
        day = parsedate_to_datetime(item.findtext('pubDate')).astimezone(timezone.utc)
        yield dict(date=day.date().isoformat(), title=title[:120], url=link)


def releases(repo):
    path = 'bormaxi8080/' + repo
    for item in json.loads(read('https://api.github.com/repos/' + path + '/releases?per_page=3')):
        link = item['html_url']
        if item.get('published_at') and link.startswith('https://github.com/' + path + '/releases/'):
            yield dict(date=item['published_at'][:10], title=repo + ' · ' + item['tag_name'][:48], url=link)


def load(source):
    try:
        return list(articles(source) if '.' in source else releases(source))
    except Exception as error:
        print('Unable to refresh', source, type(error).__name__)
        return []


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as pool:
        timeline, posts, *versions = pool.map(load, ['timeline.osintech.dev', 'osintech.substack.com', *projects])
    releases_by_date = sorted(sum(versions, []), key=lambda row: row['date'], reverse=True)
    path = Path('data/updates.json')
    data = json.loads(path.read_text()) if path.exists() else {}
    for key, rows in [('timeline', timeline), ('posts', posts), ('releases', releases_by_date)]:
        if rows:
            data[key] = rows[:3]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
