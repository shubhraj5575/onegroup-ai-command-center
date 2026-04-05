import json
import os

_data_dir = os.path.join(os.path.dirname(__file__), "..", "data")

_projects_cache = None
_leads_cache = None
_market_cache = None

def load_projects():
    global _projects_cache
    if _projects_cache is None:
        with open(os.path.join(_data_dir, "projects.json"), "r") as f:
            _projects_cache = json.load(f)
    return _projects_cache

def load_leads():
    global _leads_cache
    if _leads_cache is None:
        with open(os.path.join(_data_dir, "leads.json"), "r") as f:
            _leads_cache = json.load(f)
    return _leads_cache

def load_market_data():
    global _market_cache
    if _market_cache is None:
        with open(os.path.join(_data_dir, "market_data.json"), "r") as f:
            _market_cache = json.load(f)
    return _market_cache
