import re
from collections import Counter

import nltk
from nltk.corpus import stopwords

nltk.download('punkt_tab', quiet=True)
nltk.download('stopwords', quiet=True)

_STOPWORDS = None

def get_stopwords():
    global _STOPWORDS
    if _STOPWORDS is None:
        _STOPWORDS = set(stopwords.words('english'))
    return _STOPWORDS

def estimate_language(text):
    if not text:
        return "unknown"
    words = re.findall(r"[a-zA-Z']+", text.lower())
    if not words:
        return "unknown"
    sw = get_stopwords()
    hits = sum(1 for w in words if w in sw)
    ratio = hits / max(1, len(words))
    return "en" if ratio >= 0.02 else "unknown"

def compute_keyword_density(text):
    keyword_density = {}
    if text:
        text_clean = re.sub(r'[^\w\s]', '', text.lower())
        tokens = nltk.word_tokenize(text_clean)
        stop_words = get_stopwords()
        filtered_tokens = [word for word in tokens if word not in stop_words and word.isalpha() and len(word) > 1]
        if filtered_tokens:
            word_freq = Counter(filtered_tokens)
            total_filtered_words = sum(word_freq.values())
            most_common = word_freq.most_common(10)
            keyword_density = {word: round(count / total_filtered_words, 4) for word, count in most_common}
    return keyword_density
