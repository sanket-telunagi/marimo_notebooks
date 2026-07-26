import anywidget
import traitlets
import urllib.request
import urllib.error
import urllib.parse
import json
import threading
import pathlib

_dist = pathlib.Path(__file__).parent / "widget-ui" / "dist"

class APIClientWidget(anywidget.AnyWidget):
    # Production (built) version
    _esm = _dist / "apiClient.js"
    _css = _dist / "style.css"
    
    # Development version (Live Reload / HMR)
    # Uncomment the line below (and comment the two above) when running `bun run dev`
    # _esm = "http://localhost:5173/src/widgets/apiClient/index.jsx?anywidget"

    
    url = traitlets.Unicode("https://jsonplaceholder.typicode.com/todos/1").tag(sync=True)
    method = traitlets.Unicode("GET").tag(sync=True)
    data = traitlets.Unicode("").tag(sync=True)
    body_type = traitlets.Unicode("raw").tag(sync=True)
    trigger = traitlets.Int(0).tag(sync=True)
    
    # State for Tabs
    params = traitlets.List(traitlets.Dict(), default_value=[{"key": "", "value": "", "active": True}]).tag(sync=True)
    headers = traitlets.List(traitlets.Dict(), default_value=[{"key": "", "value": "", "active": True}]).tag(sync=True)
    form_data = traitlets.List(traitlets.Dict(), default_value=[{"key": "", "value": "", "active": True}]).tag(sync=True)
    auth_type = traitlets.Unicode("none").tag(sync=True)
    auth_details = traitlets.Dict({
        "bearerToken": "",
        "basicUsername": "",
        "basicPassword": "",
        "apiKey": "",
        "apiValue": "",
        "apiAddTo": "header",
    }).tag(sync=True)
    
    # Expose a single dictionary object for the response matching standard HTTP response naming
    response = traitlets.Dict({"status_code": None, "text": "", "json": None, "time_ms": 0, "size_bytes": 0, "headers": {}}).tag(sync=True)
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.observe(self._on_trigger, names=['trigger'])
        
    def _on_trigger(self, change):
        if self.trigger == 0:
            return
            
        def do_fetch():
            import time
            start_time = time.perf_counter()
            # Process URL params
            active_params = {p["key"]: p["value"] for p in self.params if p.get("active") and p.get("key")}
            
            if self.auth_type == "apikey" and self.auth_details.get("apiAddTo") == "query" and self.auth_details.get("apiKey"):
                active_params[self.auth_details["apiKey"]] = self.auth_details.get("apiValue", "")

            final_url = self.url
            if active_params:
                url_parts = list(urllib.parse.urlparse(final_url))
                query = dict(urllib.parse.parse_qsl(url_parts[4]))
                query.update(active_params)
                url_parts[4] = urllib.parse.urlencode(query)
                final_url = urllib.parse.urlunparse(url_parts)
            
            # Process Body
            req_data = None
            content_type = 'application/json'
            if self.method in ["POST", "PUT", "PATCH"]:
                if self.body_type == "form-data":
                    active_fd = {p["key"]: p["value"] for p in self.form_data if p.get("active") and p.get("key")}
                    if active_fd:
                        req_data = urllib.parse.urlencode(active_fd).encode('utf-8')
                        content_type = 'application/x-www-form-urlencoded'
                elif self.data:
                    req_data = self.data.encode('utf-8')
                    content_type = 'application/json'
                
            req = urllib.request.Request(final_url, data=req_data, method=self.method)
            
            # Default headers
            req.add_header('Content-Type', content_type)

            req.add_header('User-Agent', 'Marimo-API-Client/1.0')
            
            # Custom headers
            for h in self.headers:
                if h.get("active") and h.get("key"):
                    req.add_header(h["key"], h.get("value", ""))
                    
            # Auth headers
            if self.auth_type == "bearer" and self.auth_details.get("bearerToken"):
                req.add_header("Authorization", f"Bearer {self.auth_details['bearerToken']}")
            elif self.auth_type == "basic" and self.auth_details.get("basicUsername"):
                import base64
                creds = f"{self.auth_details.get('basicUsername', '')}:{self.auth_details.get('basicPassword', '')}"
                b64_creds = base64.b64encode(creds.encode('utf-8')).decode('utf-8')
                req.add_header("Authorization", f"Basic {b64_creds}")
            elif self.auth_type == "apikey" and self.auth_details.get("apiAddTo") == "header" and self.auth_details.get("apiKey"):
                req.add_header(self.auth_details["apiKey"], self.auth_details.get("apiValue", ""))
            
            res_headers_dict = {}
            try:
                with urllib.request.urlopen(req) as res:
                    status_code = res.status
                    res_headers_dict = dict(res.getheaders())
                    body_bytes = res.read()
                    body_text = body_bytes.decode('utf-8', errors='replace')
            except urllib.error.HTTPError as e:
                status_code = e.code
                res_headers_dict = dict(e.getheaders())
                body_bytes = e.read()
                body_text = body_bytes.decode('utf-8', errors='replace')
            except Exception as e:
                status_code = 500
                body_text = str(e)
                body_bytes = body_text.encode('utf-8')
                
            end_time = time.perf_counter()
            time_ms = int((end_time - start_time) * 1000)
            size_bytes = len(body_bytes)
                
            parsed_json = None
            try:
                parsed_json = json.loads(body_text)
            except:
                pass
                
            # Update the single response dictionary
            self.response = {
                "status_code": status_code,
                "text": body_text,
                "json": parsed_json,
                "time_ms": time_ms,
                "size_bytes": size_bytes,
                "headers": res_headers_dict
            }
            
        threading.Thread(target=do_fetch).start()
