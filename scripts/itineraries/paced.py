"""Parse the paced itineraries doc ("British Columbia Itineraries", Google Doc exported as plain text).

Each itinerary comes twice, "<Title> - Relaxed Itinerary" and "<Title> - Fast-paced Itinerary".
Output: one record per version, grouped later by build.py on the base slug.
"""
import re

EM = chr(0x2014)
EN = chr(0x2013)
HEAD = re.compile(r'^(.+?)\s+[' + EN + EM + r'-]\s+(Relaxed|Fast-paced) Itinerary$', re.I)
DAYH = re.compile(r'^(Days? \d+\b.*|Full day|Friday|Saturday|Sunday)$')
SLOTS = ('Morning', 'Afternoon', 'Evening')
OV_KEYS = {'Duration': 'duration', 'Best time': 'best_time', 'Travel pace': 'pace',
           'Recommended base': 'base', 'Transportation': 'transport', 'Best for': 'best_for'}
TIPS = ('Tips for this trip', 'Tips for this food trip')
NOTE_KEYS = ('What to try', 'What to look for')
BUL = re.compile(r'^[\u00b7\u2022]\s*')


def kv(line):
    m = re.match(r'^([A-Z][A-Za-z ]+?):\s*(.*)$', line)
    return (m.group(1), m.group(2)) if m else (None, None)


def parse_paced(text):
    lines = [l.replace('﻿', '').replace(' ', ' ').strip() for l in text.replace('\r', '').split('\n')]
    out, it = [], None
    mode = day = slot = stop = alt = faq = None
    for ln in lines:
        if not ln:
            continue
        h = HEAD.match(ln)
        if h:
            it = {'title': h.group(1), 'pace': 'relaxed' if h.group(2).lower() == 'relaxed' else 'fast',
                  'name': '', 'slug': '', 'meta': '', 'intro': [], 'overview': {}, 'overview_notes': [],
                  'days': [], 'alts_intro': '', 'alts': [], 'tips': [], 'faqs': []}
            out.append(it)
            mode, day, slot, stop, alt, faq = 'meta', None, None, None, None, None
            continue
        if it is None:
            continue
        k, v = kv(ln)
        if k in ('Itinerary name', 'URL slug', 'Meta description') and mode == 'meta':
            it[{'Itinerary name': 'name', 'URL slug': 'slug', 'Meta description': 'meta'}[k]] = v
            continue
        if ln == 'Trip overview':
            mode = 'ov'
            continue
        if ln == 'Day-by-day itinerary':
            mode = 'days'
            continue
        if ln == 'Other places to visit':
            mode, alt = 'alts', None
            continue
        if ln in TIPS:
            mode = 'tips'
            continue
        if ln == 'Frequently asked questions':
            mode, faq = 'faq', None
            continue
        if DAYH.match(ln) and mode in ('ov', 'days'):
            mode = 'days'
            day = {'heading': ln, 'allowance': '', 'overnight': '', 'paras': [], 'slots': []}
            it['days'].append(day)
            slot = stop = None
            continue
        if mode == 'meta':
            it['intro'].append(ln)
        elif mode == 'ov':
            if k == 'Suggested hero photo':
                continue
            if k in OV_KEYS:
                it['overview'][OV_KEYS[k]] = v
            else:
                it['overview_notes'].append(ln)
        elif mode == 'days':
            if ln in SLOTS:
                slot = {'slot': ln, 'items': []}
                day['slots'].append(slot)
                stop = None
            elif k == 'Travel allowance':
                day['allowance'] = v
            elif k == 'Overnight':
                day['overnight'] = v
            elif slot is None:
                day['paras'].append(ln)
            elif BUL.match(ln):
                slot['items'].append({'type': 'note', 'text': BUL.sub('', ln)})
                stop = None
            elif k == 'Travel':
                slot['items'].append({'type': 'travel', 'text': v})
                stop = None
            elif k in ('Lunch', 'Dinner'):
                slot['items'].append({'type': 'meal', 'label': k, 'text': v})
                stop = None
            elif k == 'Allow':
                assert stop is not None, ('Allow without a stop', it['slug'], ln)
                stop['allow'] = v
            elif k in NOTE_KEYS and stop is not None:
                stop['notes'].append([k, v])
            elif re.search(r'[.!?]$', ln):
                if stop is not None:
                    stop['text'].append(ln)
                else:
                    slot['items'].append({'type': 'note', 'text': ln})
            else:
                stop = {'type': 'stop', 'name': ln, 'text': [], 'allow': '', 'notes': []}
                slot['items'].append(stop)
        elif mode == 'alts':
            if BUL.match(ln):
                body = BUL.sub('', ln)
                m = re.match(r'^(.+?)\s+' + EM + r'\s+(.+?);\s*(.*)$', body)
                if m:
                    it['alts'].append({'name': m.group(1), 'text': [m.group(3)[0].upper() + m.group(3)[1:]], 'allow': m.group(2)})
                else:
                    it['alts'].append({'name': '', 'text': [body], 'allow': ''})
                alt = None
            elif k == 'Allow' and alt is not None:
                alt['allow'] = v
            elif re.search(r'[.!?]$', ln):
                if alt is None:
                    it['alts_intro'] = ln
                else:
                    alt['text'].append(ln)
            else:
                alt = {'name': ln, 'text': [], 'allow': ''}
                it['alts'].append(alt)
        elif mode == 'tips':
            it['tips'].append(re.sub(r'^[·•]\s*', '', ln))
        elif mode == 'faq':
            if ln.endswith('?'):
                faq = {'q': ln, 'a': []}
                it['faqs'].append(faq)
            else:
                assert faq is not None, ('answer before question', it['slug'], ln)
                faq['a'].append(ln)
    return out
