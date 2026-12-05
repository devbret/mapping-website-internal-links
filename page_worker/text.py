import hashlib
import re

def text_fingerprint(text):
    norm = re.sub(r'\s+', ' ', (text or '').lower()).strip()
    return hashlib.md5(norm.encode()).hexdigest() if norm else ""

def estimate_read_time_minutes(word_count, wpm=200):
    return round((word_count or 0) / float(wpm), 2)
