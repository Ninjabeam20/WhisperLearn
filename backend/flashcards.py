import sys
import os
import re
import json
import time
from collections import defaultdict
import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from keybert import KeyBERT
from groq import Groq

# 1. SETUP ENV & CLIENT
GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
if not GROQ_API_KEY:
    sys.stderr.write("Error: GROQ_API_KEY not found.\n")
    sys.exit(1)

groq_client = Groq(api_key=GROQ_API_KEY)

# 2. LOAD MODELS
# We load these globally so they are ready when called
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    sys.stderr.write("Spacy model not found. Downloading...\n")
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

kw_model = KeyBERT()

# --- HELPER FUNCTIONS ---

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
    except ValueError:
        return []

def keybert_keywords(text, top_n=25):
    try:
        kws = kw_model.extract_keywords(
            text,
            keyphrase_ngram_range=(1, 3),
            stop_words='english',
            top_n=top_n
        )
        return [kw for kw, _ in kws]
    except Exception:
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

    # Return terms with >= 2 votes
    keywords = [term for term, count in votes.items() if count >= 2 and len(term.split()) <= 4]
    
    # Fallback if voting is too strict for short text
    if not keywords:
        keywords = [term for term, count in votes.items() if count >= 1][:15]
        
    return keywords, sentences

def sentences_for_keyword(sentences, keyword):
    key_tokens = set(keyword.split())
    matches = []
    for sent in sentences:
        sent_tokens = set(sent.split())
        # Jaccard-ish matching
        if len(key_tokens & sent_tokens) >= max(1, len(key_tokens) - 1):
            matches.append(sent)
    return matches

def build_prompt(keyword, context):
    return f"""
        You are generating study flashcards.
        Topic: {keyword}
        Context: {context}
        Instructions:
        - Generate exactly 2 flashcards: 1 Definition, 1 Conceptual.
        - Concise answers.
        - Return strictly as JSON array: [{{"front": "Question", "back": "Answer"}}]
        """

def _extract_json_array(text):
    try:
        return json.loads(text)
    except:
        pass
    m = re.search(r"\[[\s\S]*\]", text)
    if m:
        try: return json.loads(m.group(0))
        except: pass
    return []

def llm_call(prompt):
    try:
        resp = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "Return ONLY a valid JSON array. No markdown."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
        )
        content = resp.choices[0].message.content
        return _extract_json_array(content)
    except Exception as e:
        sys.stderr.write(f"LLM Error: {e}\n")
        return []

def generate_flashcards(transcript, max_keywords=10, max_context_sents=3):
    keywords, sentences = extract_relevant_keywords(transcript)
    keywords = keywords[:max_keywords]
    
    flashcards = []
    seen = set()

    for keyword in keywords:
        related = sentences_for_keyword(sentences, keyword)
        if not related: continue

        context = " ".join(related[:max_context_sents])
        prompt = build_prompt(keyword, context)
        
        cards = llm_call(prompt)
        
        if not cards: continue

        for c in cards:
            if isinstance(c, dict) and "front" in c and "back" in c:
                front = str(c["front"]).strip()
                if front in seen: continue
                seen.add(front)
                flashcards.append(c)
        
        time.sleep(0.2) # Rate limit safety

    return flashcards

# --- MAIN ENTRY POINT ---
if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.stderr.write("Usage: python flashcards.py <input_file>\n")
        sys.exit(1)
        
    input_file = sys.argv[1]
    
    if not os.path.exists(input_file):
        sys.stderr.write("Input file not found.\n")
        sys.exit(1)
        
    with open(input_file, 'r', encoding='utf-8') as f:
        transcript_text = f.read()
        
    # Generate
    try:
        final_cards = generate_flashcards(transcript_text)
        # PRINT ONLY THE JSON TO STDOUT
        print(json.dumps(final_cards)) 
    except Exception as e:
        sys.stderr.write(f"Critical Error: {e}\n")
        sys.exit(1)