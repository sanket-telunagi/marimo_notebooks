import * as React from "react";
import { createRender, useModelState } from "@anywidget/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseCollection } from "@/lib/collectionParser";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Trash2, Plus, ChevronDown, Upload, Copy, Check, Terminal } from "lucide-react";
import ReactJson from 'react-json-view';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import { docco } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import "@/index.css";

const methodColors = {
  GET: 'text-green-600',
  POST: 'text-yellow-600',
  PUT: 'text-blue-600',
  PATCH: 'text-purple-600',
  DELETE: 'text-red-600',
  OPTIONS: 'text-pink-600',
};
const methods = Object.keys(methodColors);

function JsonResponseRenderer({ responseData }) {
  const [selectedPath, setSelectedPath] = React.useState(null);
  const [isCopied, setIsCopied] = React.useState(false);

  const handleJsonSelect = (selectEvent) => {
    const fullPathArray = [...selectEvent.namespace];
    if (selectEvent.name !== null && selectEvent.name !== undefined) {
      fullPathArray.push(selectEvent.name);
    }
    const pythonFormattedPath = 'ui.value["response"]["json"]' + fullPathArray.map((key) => {
      const isNumeric = /^\d+$/.test(String(key));
      return isNumeric ? `[${key}]` : `["${key}"]`;
    }).join('');

    setSelectedPath(pythonFormattedPath);
    setIsCopied(false);
  };

  const handleCopyPython = () => {
    if (!selectedPath) return;
    navigator.clipboard.writeText(selectedPath);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full font-sans overflow-hidden border border-border rounded-md mt-2">
      {/* JSON Path Selector Bar */}
      <div className="flex h-10 items-center justify-between border-b border-border bg-muted/30 px-3">
        <div className="flex items-center gap-2 overflow-hidden text-sm flex-1">
          <Terminal className="h-4 w-4 text-muted-foreground shrink-0" />
          {selectedPath ? (
            <code className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 truncate">
              {selectedPath}
            </code>
          ) : (
            <span className="text-xs text-muted-foreground italic">
              Click any key or value in the JSON to generate its Python path...
            </span>
          )}
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="h-6 text-[11px] ml-4 shrink-0 transition-all shadow-none px-2"
          disabled={!selectedPath}
          onClick={handleCopyPython}
        >
          {isCopied ? (
            <Check className="mr-1.5 h-3 w-3 text-green-600" />
          ) : (
            <Copy className="mr-1.5 h-3 w-3" />
          )}
          {isCopied ? 'Copied!' : 'Copy Python'}
        </Button>
      </div>

      {/* JSON Tree Viewer */}
      <div className="flex-1 p-2 bg-transparent overflow-auto max-h-[400px]">
        {responseData ? (
          <ReactJson
            src={responseData}
            theme="rjv-default"
            displayDataTypes={false}
            displayObjectSize={true}
            enableClipboard={false}
            collapsed={2}
            onSelect={handleJsonSelect}
            style={{ fontSize: '13px', backgroundColor: 'transparent' }}
          />
        ) : (
          <div className="text-sm text-muted-foreground">No data to display.</div>
        )}
      </div>
    </div>
  );
}

function ResponseViewer({ response }) {
  // Tabs: 'body', 'headers'
  const [activeTab, setActiveTab] = React.useState('body');
  // Body Views: 'pretty', 'raw', 'preview'
  const [bodyView, setBodyView] = React.useState('pretty');

  if (!response || response.status_code === null) {
    return (
      <div className="mt-6 pt-4 border-t flex flex-col gap-2">
        <div className="text-sm font-semibold text-muted-foreground">Response</div>
        <div className="bg-muted p-4 rounded-md text-sm text-muted-foreground text-center">
          Hit Send to get a response...
        </div>
      </div>
    );
  }

  const { status_code, text, json, time_ms, size_bytes, headers } = response;
  
  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return bytes + " B";
    return (bytes / 1024).toFixed(2) + " KB";
  };

  const statusColor = status_code >= 400 ? "text-destructive" : "text-green-500";
  const isJson = !!json;
  const rawDataString = text || "";
  const headerCount = headers ? Object.keys(headers).length : 0;

  return (
    <div className="mt-6 border rounded-lg overflow-hidden flex flex-col shadow-sm">
      {/* 1. METADATA HEADER BAR */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted border-b border-border text-sm">
        <div className="flex space-x-4">
          <button 
            onClick={() => setActiveTab('body')}
            className={`font-semibold pb-1 border-b-2 transition-colors ${activeTab === 'body' ? 'border-orange-500 text-orange-500' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            Body
          </button>
          <button 
            onClick={() => setActiveTab('headers')}
            className={`font-semibold pb-1 border-b-2 transition-colors ${activeTab === 'headers' ? 'border-orange-500 text-orange-500' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            Headers ({headerCount})
          </button>
        </div>
        <div className="flex space-x-6 text-xs bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
          <div>Status: <span className={`font-bold font-mono ${statusColor}`}>{status_code}</span></div>
          <div>Time: <span className="text-yellow-600 dark:text-yellow-400 font-mono font-semibold">{time_ms} ms</span></div>
          <div>Size: <span className="text-blue-600 dark:text-blue-400 font-mono font-semibold">{formatSize(size_bytes)}</span></div>
        </div>
      </div>

      {/* 2. MAIN OUTPUT CONTENT DISPLAY */}
      <div className="flex flex-col flex-1 bg-background">
        
        {/* --- BODY TAB --- */}
        {activeTab === 'body' && (
          <div className="flex flex-col h-full">
            {/* Sub-tabs for Body format */}
            <div className="flex bg-muted/30 border-b border-border text-xs px-2 pt-2">
              <button 
                onClick={() => setBodyView('pretty')} 
                className={`px-4 py-1.5 font-medium rounded-t-md transition-colors ${bodyView === 'pretty' ? 'bg-background border-t border-x border-border text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Pretty
              </button>
              <button 
                onClick={() => setBodyView('raw')} 
                className={`px-4 py-1.5 font-medium rounded-t-md transition-colors ${bodyView === 'raw' ? 'bg-background border-t border-x border-border text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Raw
              </button>
              <button 
                onClick={() => setBodyView('preview')} 
                className={`px-4 py-1.5 font-medium rounded-t-md transition-colors ${bodyView === 'preview' ? 'bg-background border-t border-x border-border text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Preview
              </button>
            </div>

            {/* Body Renderer */}
            <div className="p-4 min-h-[300px] max-h-[500px] overflow-auto">
              {bodyView === 'pretty' && isJson && (
                <JsonResponseRenderer responseData={json} />
              )}
              
              {bodyView === 'pretty' && !isJson && (
                <SyntaxHighlighter language="html" style={docco} customStyle={{ margin: 0, fontSize: '13px', backgroundColor: 'transparent' }}>
                  {rawDataString}
                </SyntaxHighlighter>
              )}

              {bodyView === 'raw' && (
                <textarea 
                  readOnly 
                  value={rawDataString} 
                  className="w-full h-80 bg-transparent outline-none resize-none font-mono text-[13px] text-foreground"
                />
              )}

              {bodyView === 'preview' && (
                <iframe 
                  title="preview"
                  srcDoc={rawDataString} 
                  className="w-full h-80 bg-white rounded border border-border"
                  sandbox="allow-same-origin"
                />
              )}
            </div>
          </div>
        )}

        {/* --- HEADERS TAB --- */}
        {activeTab === 'headers' && (
          <div className="p-0 min-h-[300px] max-h-[500px] overflow-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  <th className="border-b border-border p-2 px-4 font-semibold text-muted-foreground w-1/3">Key</th>
                  <th className="border-b border-border p-2 px-4 font-semibold text-muted-foreground">Value</th>
                </tr>
              </thead>
              <tbody>
                {headers && Object.entries(headers).map(([key, value]) => (
                  <tr key={key} className="hover:bg-muted/30 transition-colors">
                    <td className="border-b border-border p-2 px-4 font-mono font-semibold break-all">{key}</td>
                    <td className="border-b border-border p-2 px-4 font-mono break-all">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

function RequestTableEditor({ items, setItems }) {
  const handleParamChange = (index, field, val) => {
    const newParams = [...items];
    newParams[index][field] = val;

    if (val !== '') {
      newParams[index].active = true;
    } else if (newParams[index].key === '' && newParams[index].value === '') {
      newParams[index].active = false;
    }

    if (index === newParams.length - 1 && val !== '') {
      newParams.push({ key: '', value: '', active: false });
    }

    setItems(newParams);
  };

  const handleToggleEnable = (index, checked) => {
    const newParams = [...items];
    newParams[index].active = checked;
    setItems(newParams);
  };

  const handleDeleteRow = (index) => {
    if (items.length === 1) {
      setItems([{ key: '', value: '', active: false }]);
      return;
    }
    const newParams = items.filter((_, i) => i !== index);
    setItems(newParams);
  };

  return (
    <div className="rounded-md border border-border bg-background">
      {/* Table Header */}
      <div className="grid grid-cols-[40px_1fr_1fr_40px] border-b border-border bg-muted/30">
        <div className="flex items-center justify-center py-2" />
        <div className="border-l border-border px-3 py-2 text-xs font-medium text-muted-foreground">Key</div>
        <div className="border-l border-border px-3 py-2 text-xs font-medium text-muted-foreground">Value</div>
        <div />
      </div>

      {/* Dynamic Rows */}
      {items.map((param, index) => {
        const isLastRow = index === items.length - 1;

        return (
          <div key={index} className="group grid grid-cols-[40px_1fr_1fr_40px] border-b border-border last:border-b-0 hover:bg-muted/10 transition-colors">
            {/* Checkbox */}
            <div className="flex items-center justify-center">
              {(!isLastRow || param.key || param.value) && (
                <input
                  type="checkbox"
                  checked={param.active}
                  onChange={(e) => handleToggleEnable(index, e.target.checked)}
                  className="h-3.5 w-3.5 accent-blue-600 rounded cursor-pointer"
                />
              )}
            </div>

            {/* Key Input */}
            <div className="border-l border-border">
              <Input
                placeholder="Key"
                value={param.key}
                onChange={(e) => handleParamChange(index, 'key', e.target.value)}
                className="h-9 w-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/50 font-mono text-[13px]"
              />
            </div>

            {/* Value Input */}
            <div className="border-l border-border">
              <Input
                placeholder="Value"
                value={param.value}
                onChange={(e) => handleParamChange(index, 'value', e.target.value)}
                className="h-9 w-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/50 font-mono text-[13px]"
              />
            </div>

            {/* Action Column */}
            <div className="flex items-center justify-center gap-1 border-l border-border bg-muted/10 px-1">
              {(!isLastRow || param.key || param.value) && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Insert Row Below"
                    onClick={() => {
                      const newParams = [...items];
                      newParams.splice(index + 1, 0, { key: '', value: '', active: false });
                      setItems(newParams);
                    }}
                    className="h-6 w-6 opacity-0 transition-opacity hover:bg-blue-100 hover:text-blue-600 group-hover:opacity-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Delete Row"
                    onClick={() => handleDeleteRow(index)}
                    className="h-6 w-6 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AuthorizationTab({ authType, setAuthType, authDetails, setAuthDetails }) {
  const handleDetailChange = (field, value) => {
    setAuthDetails((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="flex h-full w-full font-sans text-sm border border-border rounded-md bg-card overflow-hidden min-h-[300px]">
      {/* LEFT COLUMN: Auth Type Selector */}
      <div className="w-[250px] border-r border-border p-4 shrink-0 bg-muted/10">
        <label className="mb-2 block text-xs font-semibold text-muted-foreground uppercase">
          Type
        </label>
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="outline" className="w-full justify-between font-normal bg-background shadow-sm border-input">
              {authType === 'none' ? 'No Auth' : authType === 'bearer' ? 'Bearer Token' : authType === 'basic' ? 'Basic Auth' : 'API Key'}
              <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          } />
          <DropdownMenuContent align="start" className="w-[216px]">
            <DropdownMenuItem onClick={() => setAuthType('none')}>No Auth</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAuthType('bearer')}>Bearer Token</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAuthType('basic')}>Basic Auth</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAuthType('apikey')}>API Key</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
          The authorization details will be automatically used when you send the request.
        </p>
      </div>

      {/* RIGHT COLUMN: Dynamic Input Fields */}
      <div className="flex-1 p-6 bg-background">
        {authType === 'none' && (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            This request does not use any authorization.
          </div>
        )}

        {authType === 'bearer' && (
          <div className="max-w-md space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Token</label>
              <Input
                type="text"
                placeholder="Token"
                value={authDetails?.bearerToken || ''}
                onChange={(e) => handleDetailChange('bearerToken', e.target.value)}
                className="shadow-sm focus-visible:ring-1 focus-visible:ring-blue-500 font-mono"
              />
            </div>
          </div>
        )}

        {authType === 'basic' && (
          <div className="max-w-md space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Username</label>
              <Input
                type="text"
                placeholder="Username"
                value={authDetails?.basicUsername || ''}
                onChange={(e) => handleDetailChange('basicUsername', e.target.value)}
                className="shadow-sm focus-visible:ring-1 focus-visible:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Password</label>
              <Input
                type="password"
                placeholder="Password"
                value={authDetails?.basicPassword || ''}
                onChange={(e) => handleDetailChange('basicPassword', e.target.value)}
                className="shadow-sm focus-visible:ring-1 focus-visible:ring-blue-500"
              />
            </div>
          </div>
        )}

        {authType === 'apikey' && (
          <div className="max-w-md space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Key</label>
              <Input
                type="text"
                placeholder="Key"
                value={authDetails?.apiKey || ''}
                onChange={(e) => handleDetailChange('apiKey', e.target.value)}
                className="shadow-sm focus-visible:ring-1 focus-visible:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Value</label>
              <Input
                type="text"
                placeholder="Value"
                value={authDetails?.apiValue || ''}
                onChange={(e) => handleDetailChange('apiValue', e.target.value)}
                className="shadow-sm focus-visible:ring-1 focus-visible:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Add to</label>
              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button variant="outline" className="w-full justify-between font-normal bg-background shadow-sm border-input mt-1">
                    {authDetails?.apiAddTo === 'query' ? 'Query Params' : 'Header'}
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                } />
                <DropdownMenuContent align="start" className="w-[448px]">
                  <DropdownMenuItem onClick={() => handleDetailChange('apiAddTo', 'header')}>Header</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDetailChange('apiAddTo', 'query')}>Query Params</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function APIClientUI({ 
  url, setUrl, 
  method, setMethod, 
  data, setData, 
  bodyType, setBodyType,
  formData, setFormData,
  authType, setAuthType,
  authDetails, setAuthDetails,
  trigger, setTrigger, 
  response, 
  params, setParams, 
  headers, setHeaders 
}) {
  const handleSend = () => {
    setTrigger(trigger + 1);
  };

  const activeHeadersCount = headers.filter(h => h.active && h.key).length;
  const activeParamsCount = params.filter(p => p.active && p.key).length;

  return (
    <div className="api-client-widget flex flex-col p-6 border rounded-xl bg-card text-card-foreground shadow-sm max-w-4xl min-h-[500px] w-full">
      
      {/* Top Bar (URL & Send) */}
      <div className="flex w-full items-center gap-2 p-4 bg-muted/20 border-b border-border rounded-t-xl">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="outline" className={`w-[110px] justify-between font-bold shadow-none border-input bg-background focus:ring-0 ${methodColors[method] || 'text-foreground'}`}>
              {method}
              <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          } />
          <DropdownMenuContent align="start">
            {methods.map((m) => (
              <DropdownMenuItem 
                key={m} 
                onClick={() => setMethod(m)}
                className={`font-semibold ${methodColors[m]}`}
              >
                {m}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        
        <Input 
          type="text" 
          placeholder="https://api.example.com/data" 
          value={url} 
          onChange={(e) => setUrl(e.target.value)} 
          className="flex-1 font-mono text-[14px] bg-background border-input placeholder:text-muted-foreground/50 shadow-none focus-visible:ring-1 focus-visible:ring-blue-600"
        />
        
        <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700 text-white px-8 font-semibold shadow-none rounded-md">Send</Button>
      </div>
      
      {/* Tabs Area */}
      {/* Tabs Area */}
      <Tabs defaultValue="params" className="flex-1 flex flex-col mb-4 overflow-hidden">
        {/* TAB LIST - Styled to match Postman's under-border tabs */}
        <TabsList variant="line" className="gap-6 border-b border-border">
          {[
            { id: 'params', label: 'Params', count: activeParamsCount },
            { id: 'body', label: 'Body' },
            { id: 'headers', label: 'Headers', count: activeHeadersCount },
            { id: 'auth', label: 'Authorization' },
            { id: 'pre', label: 'Pre-request Script' },
            { id: 'post', label: 'Tests' }
          ].map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="uppercase tracking-wide text-[13px] data-[state=active]:shadow-[inset_0_-2px_0_0_#f97316] data-[state=active]:text-orange-500"
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 inline-flex items-center justify-center bg-muted/50 text-foreground text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                  {tab.count}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        
        <div className="mt-4 flex-1">
          <TabsContent value="params" className="mt-0">
            <h3 className="mb-4 text-xs font-semibold uppercase text-muted-foreground">Query Parameters</h3>
            <RequestTableEditor items={params} setItems={setParams} />
          </TabsContent>
          
          <TabsContent value="headers" className="mt-0">
            <h3 className="mb-4 text-xs font-semibold uppercase text-muted-foreground">Headers</h3>
            <RequestTableEditor items={headers} setItems={setHeaders} />
          </TabsContent>
          
          <TabsContent value="body" className="mt-0">
            <div className="flex items-center gap-4 mb-3">
              <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="bodyType"
                  checked={bodyType === "raw"} 
                  onChange={() => setBodyType("raw")} 
                  className="accent-blue-600 w-3 h-3 cursor-pointer" 
                /> raw
              </label>
              <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="bodyType"
                  checked={bodyType === "form-data"} 
                  onChange={() => setBodyType("form-data")} 
                  className="accent-blue-600 w-3 h-3 cursor-pointer" 
                /> x-www-form-urlencoded
              </label>
            </div>
            
            {bodyType === "raw" && (
              <Textarea 
                placeholder="{}" 
                value={data} 
                onChange={(e) => setData(e.target.value)} 
                className="min-h-[200px] font-mono text-[13px] border-border shadow-none focus-visible:ring-1 focus-visible:ring-blue-600"
              />
            )}
            
            {bodyType === "form-data" && (
              <RequestTableEditor items={formData} setItems={setFormData} />
            )}
          </TabsContent>
          
          <TabsContent value="auth" className="mt-0">
            <AuthorizationTab authType={authType} setAuthType={setAuthType} authDetails={authDetails} setAuthDetails={setAuthDetails} />
          </TabsContent>
          <TabsContent value="pre" className="mt-0 text-sm text-muted-foreground p-4 text-center border rounded-md bg-muted/10">Pre-request scripts coming soon.</TabsContent>
          <TabsContent value="post" className="mt-0 text-sm text-muted-foreground p-4 text-center border rounded-md bg-muted/10">Post-request tests coming soon.</TabsContent>
        </div>
      </Tabs>
      
      {/* Response Area */}
      <ResponseViewer response={response} />
      
    </div>
  );
}

export function TabbedAPIClient({ 
  url, setUrl, method, setMethod, data, setData, 
  bodyType, setBodyType, formData, setFormData,
  authType, setAuthType, authDetails, setAuthDetails,
  trigger, setTrigger, response,
  params, setParams, headers, setHeaders 
}) {
  const [tabs, setTabs] = React.useState([{
    id: 'default',
    name: 'Untitled Request',
    url: url || 'https://jsonplaceholder.typicode.com/todos/1',
    method: method || 'GET',
    data: data || '',
    bodyType: bodyType || 'raw',
    params: params || [{key: "", value: "", active: true}],
    headers: headers || [{key: "", value: "", active: true}],
    formData: formData || [{key: "", value: "", active: true}],
    authType: authType || 'none',
    authDetails: authDetails || { bearerToken: '', basicUsername: '', basicPassword: '', apiKey: '', apiValue: '', apiAddTo: 'header' },
    response: response || null
  }]);
  
  const [activeTabId, setActiveTabId] = React.useState('default');
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  const updateActiveTab = (field, value) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, [field]: value } : t));
    
    // Sync to backend immediately
    if (field === 'url' && setUrl) setUrl(value);
    if (field === 'method' && setMethod) setMethod(value);
    if (field === 'data' && setData) setData(value);
    if (field === 'bodyType' && setBodyType) setBodyType(value);
    if (field === 'params' && setParams) setParams(value);
    if (field === 'headers' && setHeaders) setHeaders(value);
    if (field === 'formData' && setFormData) setFormData(value);
    if (field === 'authType' && setAuthType) setAuthType(value);
    if (field === 'authDetails' && setAuthDetails) setAuthDetails(value);
  };

  React.useEffect(() => {
    if (response) {
      setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, response } : t));
    }
  }, [response]);

  React.useEffect(() => {
    if (activeTab) {
      if (setUrl) setUrl(activeTab.url);
      if (setMethod) setMethod(activeTab.method);
      if (setData) setData(activeTab.data);
      if (setBodyType) setBodyType(activeTab.bodyType);
      if (setParams) setParams(activeTab.params);
      if (setHeaders) setHeaders(activeTab.headers);
      if (setFormData) setFormData(activeTab.formData);
      if (setAuthType) setAuthType(activeTab.authType);
      if (setAuthDetails) setAuthDetails(activeTab.authDetails);
    }
  }, [activeTabId]);

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonData = JSON.parse(event.target.result);
        const parsedRequests = parseCollection(jsonData);
        if (parsedRequests.length > 0) {
          setTabs(prev => [...prev, ...parsedRequests]);
          setActiveTabId(parsedRequests[0].id);
        }
      } catch (err) {
        console.error("Failed to parse collection", err);
        alert("Invalid collection format");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // reset input
  };

  const closeTab = (id, e) => {
    e.stopPropagation();
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (activeTabId === id && newTabs.length > 0) {
        setActiveTabId(newTabs[newTabs.length - 1].id);
      }
      return newTabs;
    });
  };

  const addNewTab = () => {
    const newId = Math.random().toString(36).substring(2, 9);
    setTabs(prev => [...prev, {
      id: newId,
      name: 'New Request',
      url: '',
      method: 'GET',
      data: '',
      bodyType: 'raw',
      params: [{key: "", value: "", active: true}],
      headers: [{key: "", value: "", active: true}],
      formData: [{key: "", value: "", active: true}],
      authType: 'none',
      authDetails: { bearerToken: '', basicUsername: '', basicPassword: '', apiKey: '', apiValue: '', apiAddTo: 'header' },
      response: null
    }]);
    setActiveTabId(newId);
  };

  return (
    <div className="flex flex-col w-full h-full max-w-5xl mx-auto font-sans">
      {/* Top Tab Bar */}
      {/* Top Tab Bar */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto border-b border-border px-1 no-scrollbar">
         <Tabs value={activeTabId} onValueChange={setActiveTabId} className="flex-1 w-full flex items-center min-w-0">
           <TabsList variant="line" className="border-0">
             {tabs.map(tab => (
               <TabsTrigger 
                 key={tab.id} 
                 value={tab.id}
                 className="group"
               >
                 <div className="flex items-center gap-2">
                   <span className={tab.id === activeTabId ? (methodColors[tab.method] || '') : ''}>{tab.method}</span>
                   <span className="truncate max-w-[120px] font-medium">{tab.name}</span>
                   {tabs.length > 1 && (
                     <Trash2 className="h-3 w-3 ml-1 opacity-50 hover:opacity-100 hover:text-red-500 transition-opacity" onClick={(e) => closeTab(tab.id, e)} />
                   )}
                 </div>
               </TabsTrigger>
             ))}
             <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 shadow-none hover:bg-muted ml-2" onClick={addNewTab} title="New Request">
               <Plus className="h-4 w-4 text-muted-foreground" />
             </Button>
           </TabsList>
         </Tabs>

         <label htmlFor="import-collection" className="cursor-pointer shrink-0 mb-1" title="Import Collection">
           <div className="flex items-center justify-center bg-background border border-border h-9 w-9 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shadow-sm">
             <Upload className="h-4 w-4" />
           </div>
           <input id="import-collection" type="file" accept=".json" className="hidden" onChange={handleImport} />
         </label>
      </div>

      <APIClientUI 
        url={activeTab.url} setUrl={(val) => updateActiveTab('url', val)}
        method={activeTab.method} setMethod={(val) => updateActiveTab('method', val)}
        data={activeTab.data} setData={(val) => updateActiveTab('data', val)}
        bodyType={activeTab.bodyType} setBodyType={(val) => updateActiveTab('bodyType', val)}
        formData={activeTab.formData} setFormData={(val) => updateActiveTab('formData', val)}
        authType={activeTab.authType} setAuthType={(val) => updateActiveTab('authType', val)}
        authDetails={activeTab.authDetails} setAuthDetails={(val) => updateActiveTab('authDetails', val)}
        trigger={trigger} setTrigger={setTrigger}
        response={activeTab.response}
        params={activeTab.params} setParams={(val) => updateActiveTab('params', val)}
        headers={activeTab.headers} setHeaders={(val) => updateActiveTab('headers', val)}
      />
    </div>
  );
}

function App() {
  const [url, setUrl] = useModelState("url");
  const [method, setMethod] = useModelState("method");
  const [data, setData] = useModelState("data");
  const [bodyType, setBodyType] = useModelState("body_type");
  const [trigger, setTrigger] = useModelState("trigger");
  const [response] = useModelState("response");
  
  const [params, setParams] = useModelState("params");
  const [headers, setHeaders] = useModelState("headers");
  const [formData, setFormData] = useModelState("form_data");
  const [authType, setAuthType] = useModelState("auth_type");
  const [authDetails, setAuthDetails] = useModelState("auth_details");

  return (
    <TabbedAPIClient 
      url={url} setUrl={setUrl}
      method={method} setMethod={setMethod}
      data={data} setData={setData}
      bodyType={bodyType} setBodyType={setBodyType}
      formData={formData} setFormData={setFormData}
      authType={authType} setAuthType={setAuthType}
      authDetails={authDetails} setAuthDetails={setAuthDetails}
      trigger={trigger} setTrigger={setTrigger}
      response={response}
      params={params} setParams={setParams}
      headers={headers} setHeaders={setHeaders}
    />
  );
}

export default { render: createRender(App) };
