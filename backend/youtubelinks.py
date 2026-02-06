import sys
import os
import re
import json
import time
import requests
from urllib.parse import quote
from collections import defaultdict

# 1. LOAD NLP MODELS
# We do this globally.
import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from keybert import KeyBERT
import numpy as np

try:
    nlp = spacy.load("en_core_web_sm")
except:
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

kw_model = KeyBERT()

# --- HELPER FUNCTIONS (Keyword Extraction) ---

def clean_text(text):
    text = text.lower()
    text = re.sub(r'\[.*?\]', '', text)
    text = re.sub(r'\(.*?\)', '', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def get_informative_sentences(text, min_words=6):
    sentences = re.split(r'[.!?]', text)
    return [s.strip() for s in sentences if len(s.split()) >= min_words]

def extract_noun_phrases(sentences):
    phrases = set()
    for sent in sentences:
        doc = nlp(sent)
        for chunk in doc.noun_chunks:
            if 1 <= len(chunk.text.split()) <= 4:
                phrases.add(chunk.text)
    return phrases

def tfidf_keywords(sentences, top_n=25):
    if not sentences: return []
    try:
        vectorizer = TfidfVectorizer(
            stop_words='english',
            ngram_range=(1, 3),
            token_pattern=r'(?u)\b[a-zA-Z][a-zA-Z]+\b'
        )
        tfidf = vectorizer.fit_transform(sentences)
        scores = zip(vectorizer.get_feature_names_out(), tfidf.sum(axis=0).A1)
        sorted_scores = sorted(scores, key=lambda x: x[1], reverse=True)
        return [w for w, _ in sorted_scores[:top_n]]
    except:
        return []

def keybert_keywords(text, top_n=25):
    try:
        kws = kw_model.extract_keywords(text, keyphrase_ngram_range=(1, 3), stop_words='english', top_n=top_n)
        return [kw for kw, _ in kws]
    except:
        return []

def normalize(term):
    doc = nlp(term)
    return " ".join(token.lemma_ for token in doc if token.is_alpha and not token.is_stop)

def extract_relevant_keywords(transcript):
    cleaned = clean_text(transcript)
    sentences = get_informative_sentences(cleaned)

    noun_phrases = extract_noun_phrases(sentences)
    tfidf_terms = tfidf_keywords(sentences)
    keybert_terms = keybert_keywords(cleaned)

    votes = defaultdict(int)
    for group in [noun_phrases, tfidf_terms, keybert_terms]:
        for term in group:
            votes[normalize(term)] += 1

    # Keep terms with >= 2 votes
    keywords = [term for term, count in votes.items() if count >= 2 and len(term.split()) <= 4]
    
    # Fallback
    if not keywords:
        keywords = [term for term, count in votes.items()][:10]

    return keywords

# --- YOUTUBE SEARCH FUNCTIONS ---

def search_youtube_videos(keyword, max_results=3):
    try:
        if not keyword: return []
        search_query = quote(f"{keyword} tutorial")
        url = f"https://www.youtube.com/results?search_query={search_query}"
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'}
        
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code != 200: return []

        # Simple Regex Scraping (Note: Fragile if YouTube changes HTML, but works for now)
        video_ids = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', response.text)
        titles = re.findall(r'"title":{"runs":\[{"text":"([^"]+)"}', response.text)
        channels = re.findall(r'"ownerText":{"runs":\[{"text":"([^"]+)"', response.text)

        unique_ids = []
        [unique_ids.append(x) for x in video_ids if x not in unique_ids]

        videos = []
        for i in range(min(max_results, len(unique_ids))):
            vid_id = unique_ids[i]
            title = titles[i] if i < len(titles) else f"Tutorial: {keyword}"
            channel = channels[i] if i < len(channels) else "YouTube"
            
            videos.append({
                'title': title,
                'url': f"https://www.youtube.com/watch?v={vid_id}",
                'thumbnail': f"https://img.youtube.com/vi/{vid_id}/mqdefault.jpg", # Added thumbnail
                'channel': channel
            })
        return videos
    except Exception:
        return []

def generate_youtube_recommendations(transcript, max_keywords=5):
    keywords = extract_relevant_keywords(transcript)
    
    # Filter generic words
    generic_terms = {'beginner', 'introduction', 'tutorial', 'lecture'}
    keywords = [k for k in keywords if k.lower() not in generic_terms][:max_keywords]

    recommendations = []
    
    for keyword in keywords:
        videos = search_youtube_videos(keyword, max_results=2)
        if videos:
            recommendations.append({
                'keyword': keyword.title(),
                'videos': videos
            })
        time.sleep(0.5) # Be polite to YouTube
        
    return recommendations

# --- MAIN ---
if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.stderr.write("Usage: python youtubelinks.py <input_file>\n")
        sys.exit(1)

    input_file = sys.argv[1]
    
    if not os.path.exists(input_file):
        sys.stderr.write("File not found\n")
        sys.exit(1)

    with open(input_file, 'r', encoding='utf-8') as f:
        transcript = f.read()

    try:
        results = generate_youtube_recommendations(transcript)
        print(json.dumps(results)) # Print JSON to Stdout
    except Exception as e:
        sys.stderr.write(f"Error: {e}\n")
        sys.exit(1)