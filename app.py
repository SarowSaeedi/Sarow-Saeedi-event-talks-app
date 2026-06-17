from flask import Flask, render_template, jsonify
import urllib.request
import xml.etree.ElementTree as ET
import re
from datetime import datetime

app = Flask(__name__)

def parse_feed():
    urls = [
        "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml",
        "https://cloud.google.com/feeds/bigquery-release-notes.xml"
    ]
    xml_data = None
    last_error = None
    for url in urls:
        try:
            req = urllib.request.Request(
                url, 
                headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AntigravityFeedReader/1.0'}
            )
            with urllib.request.urlopen(req, timeout=10) as response:
                xml_data = response.read()
                break
        except Exception as e:
            last_error = e
            print(f"Failed to fetch from {url}: {e}")
            
    if not xml_data:
        raise Exception(f"Could not fetch release notes from any source URL. Last error: {last_error}")

    root = ET.fromstring(xml_data)
    namespaces = {'atom': 'http://www.w3.org/2005/Atom'}
    entries = []
    
    # Try to extract the last updated date of the feed itself
    feed_updated_el = root.find('atom:updated', namespaces)
    feed_updated = feed_updated_el.text if feed_updated_el is not None else ""
    
    for entry in root.findall('atom:entry', namespaces):
        title_el = entry.find('atom:title', namespaces)
        updated_el = entry.find('atom:updated', namespaces)
        content_el = entry.find('atom:content', namespaces)
        link_el = entry.find('atom:link', namespaces)
        id_el = entry.find('atom:id', namespaces)
        
        raw_content = content_el.text if content_el is not None else ""
        
        # Extract category from <h3> (e.g. <h3>Feature</h3>, <h3>Announcement</h3>)
        category = "Update"
        match = re.search(r'<h3>(.*?)</h3>', raw_content, re.IGNORECASE)
        if match:
            category = match.group(1).strip()
            # Remove <h3> from the content to avoid repeating it in UI
            clean_content = re.sub(r'<h3>.*?</h3>', '', raw_content, count=1).strip()
        else:
            clean_content = raw_content
            
        link = ""
        if link_el is not None:
            link = link_el.attrib.get('href', '')
            
        # Parse date to make it look nicer if possible
        date_str = updated_el.text if updated_el is not None else ""
        formatted_date = date_str
        try:
            # E.g. "2026-06-16T00:00:00-07:00" -> "June 16, 2026"
            dt = datetime.fromisoformat(date_str)
            formatted_date = dt.strftime("%B %d, %Y")
        except Exception:
            # Fallback to title which is often the date "June 16, 2026"
            if title_el is not None:
                formatted_date = title_el.text

        entries.append({
            'id': id_el.text if id_el is not None else '',
            'title': title_el.text if title_el is not None else 'No Title',
            'date': formatted_date,
            'iso_date': date_str,
            'category': category,
            'content': clean_content,
            'link': link
        })
        
    return {
        'feed_updated': feed_updated,
        'entries': entries
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def releases():
    try:
        data = parse_feed()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
