import * as React from "react";
import { createRender, useModelState } from "@anywidget/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Plus, Folder, Clock, Search, User, Settings, ChevronRight, LayoutPanelLeft } from "lucide-react";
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

function ResponseViewer({ response }) {
  const [activeTab, setActiveTab] = React.useState('body');
  const [bodyView, setBodyView] = React.useState('pretty');

  if (!response || response.status_code === null) {
    return (
      <div className="flex flex-col h-full items-center justify-center bg-muted/5">
        <div className="text-sm font-semibold text-muted-foreground">Response</div>
        <div className="text-sm text-muted-foreground mt-2">Hit Send to get a response...</div>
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
    <div className="flex h-full flex-col bg-muted/5">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-muted/10 px-4 text-sm">
        <div className="flex h-full gap-4">
          <button 
            onClick={() => setActiveTab('body')}
            className={`font-semibold h-full border-b-2 transition-colors ${activeTab === 'body' ? 'border-orange-500 text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            Body
          </button>
          <button 
            onClick={() => setActiveTab('headers')}
            className={`font-semibold h-full border-b-2 transition-colors ${activeTab === 'headers' ? 'border-orange-500 text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            Headers ({headerCount})
          </button>
        </div>
        <div className="flex gap-4 text-xs text-muted-foreground">
          <span>Status: <span className={`font-semibold ${statusColor}`}>{status_code}</span></span>
          <span>Time: <span className="font-semibold text-yellow-600 dark:text-yellow-400">{time_ms} ms</span></span>
          <span>Size: <span className="font-semibold text-blue-600 dark:text-blue-400">{formatSize(size_bytes)}</span></span>
        </div>
      </div>

      <div className="flex flex-col flex-1 bg-background overflow-hidden">
        {activeTab === 'body' && (
          <div className="flex flex-col h-full">
            <div className="flex bg-muted/10 border-b border-border text-xs px-2 pt-2 shrink-0">
              {['pretty', 'raw', 'preview'].map(view => (
                <button 
                  key={view}
                  onClick={() => setBodyView(view)} 
                  className={`px-4 py-1.5 font-medium rounded-t-md transition-colors capitalize ${bodyView === view ? 'bg-background border-t border-x border-border text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {view}
                </button>
              ))}
            </div>

            <ScrollArea className="flex-1">
              <div className="p-4 h-full">
                {bodyView === 'pretty' && isJson && (
                  <div className="text-[13px]">
                    <ReactJson src={json} theme="rjv-default" displayDataTypes={false} enableClipboard={true} collapsed={2} style={{ backgroundColor: 'transparent' }}/>
                  </div>
                )}
                {bodyView === 'pretty' && !isJson && (
                  <SyntaxHighlighter language="html" style={docco} customStyle={{ margin: 0, fontSize: '13px', backgroundColor: 'transparent' }}>
                    {rawDataString}
                  </SyntaxHighlighter>
                )}
                {bodyView === 'raw' && (
                  <textarea readOnly value={rawDataString} className="w-full min-h-[300px] h-full bg-transparent outline-none resize-none font-mono text-[13px] text-foreground" />
                )}
                {bodyView === 'preview' && (
                  <iframe title="preview" srcDoc={rawDataString} className="w-full min-h-[300px] h-full bg-white rounded border border-border" sandbox="allow-same-origin" />
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {activeTab === 'headers' && (
          <ScrollArea className="flex-1">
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
          </ScrollArea>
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
      <div className="grid grid-cols-[40px_1fr_1fr_40px] border-b border-border bg-muted/30">
        <div className="flex items-center justify-center py-2" />
        <div className="border-l border-border px-3 py-2 text-xs font-medium text-muted-foreground">Key</div>
        <div className="border-l border-border px-3 py-2 text-xs font-medium text-muted-foreground">Value</div>
        <div />
      </div>
      {items.map((param, index) => {
        const isLastRow = index === items.length - 1;
        return (
          <div key={index} className="group grid grid-cols-[40px_1fr_1fr_40px] border-b border-border last:border-b-0 hover:bg-muted/10 transition-colors">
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
            <div className="border-l border-border">
              <Input
                placeholder="Key"
                value={param.key}
                onChange={(e) => handleParamChange(index, 'key', e.target.value)}
                className="h-9 w-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/50 font-mono text-[13px]"
              />
            </div>
            <div className="border-l border-border">
              <Input
                placeholder="Value"
                value={param.value}
                onChange={(e) => handleParamChange(index, 'value', e.target.value)}
                className="h-9 w-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/50 font-mono text-[13px]"
              />
            </div>
            <div className="flex items-center justify-center gap-1 border-l border-border bg-muted/10 px-1">
              {(!isLastRow || param.key || param.value) && (
                <>
                  <Button variant="ghost" size="icon" title="Insert Row Below" onClick={() => { const newParams = [...items]; newParams.splice(index + 1, 0, { key: '', value: '', active: false }); setItems(newParams); }} className="h-6 w-6 opacity-0 transition-opacity hover:bg-blue-100 hover:text-blue-600 group-hover:opacity-100">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" title="Delete Row" onClick={() => handleDeleteRow(index)} className="h-6 w-6 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100">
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

export function APIClientUI({ 
  url, setUrl, method, setMethod, data, setData, 
  bodyType, setBodyType, formData, setFormData, trigger, setTrigger, 
  response, params, setParams, headers, setHeaders 
}) {
  const [activeSidebarTab, setActiveSidebarTab] = React.useState("collections");

  const handleSend = () => {
    setTrigger(trigger + 1);
  };

  const activeHeadersCount = headers.filter(h => h.active && h.key).length;
  const activeParamsCount = params.filter(p => p.active && p.key).length;

  return (
    <div className="flex h-screen min-h-[600px] w-full flex-col bg-background text-foreground overflow-hidden font-sans border-t border-border">
      
      {/* ================= HEADER ================= */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-muted/30 px-4">
        <div className="flex items-center gap-4">
          <LayoutPanelLeft className="h-5 w-5 text-orange-500" />
          <nav className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <span className="cursor-pointer text-foreground font-semibold">Workspaces</span>
            <span className="cursor-pointer hover:text-foreground transition-colors">API Network</span>
            <span className="cursor-pointer hover:text-foreground transition-colors">Explore</span>
          </nav>
        </div>

        <div className="flex w-1/3 max-w-md items-center rounded-md border border-border bg-muted/50 px-3 py-1">
          <Search className="mr-2 h-4 w-4 text-muted-foreground" />
          <Input 
            className="h-6 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-sm" 
            placeholder="Search API Client" 
          />
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <Settings className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full">
            <User className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* ================= MAIN WORKSPACE ================= */}
      <ResizablePanelGroup direction="horizontal" className="flex-1 overflow-hidden">
        
        {/* --- SIDEBAR PANEL --- */}
        <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="bg-muted/10">
          <div className="flex h-full flex-col">
            <div className="flex shrink-0 items-center gap-4 border-b border-border px-4 py-2 text-sm text-muted-foreground">
              <span 
                className={`cursor-pointer transition-colors ${activeSidebarTab === 'collections' ? 'font-semibold text-foreground' : 'hover:text-foreground'}`}
                onClick={() => setActiveSidebarTab('collections')}
              >
                <Folder className="mb-1 inline-block h-4 w-4 mr-1" /> Collections
              </span>
              <span 
                className={`cursor-pointer transition-colors ${activeSidebarTab === 'history' ? 'font-semibold text-foreground' : 'hover:text-foreground'}`}
                onClick={() => setActiveSidebarTab('history')}
              >
                <Clock className="mb-1 inline-block h-4 w-4 mr-1" /> History
              </span>
            </div>

            <ScrollArea className="flex-1">
              <div className="space-y-1 p-2">
                <Button variant="ghost" className="w-full justify-start h-8 px-2 text-sm font-medium text-muted-foreground">
                  <ChevronRight className="mr-1 h-4 w-4" /> Auth API
                </Button>
                <Button variant="ghost" className="w-full justify-start h-8 px-2 text-sm font-medium text-muted-foreground">
                  <ChevronRight className="mr-1 h-4 w-4" /> Payment Gateway v2
                </Button>
                <Button variant="ghost" className="w-full justify-start h-8 px-2 text-sm font-medium bg-muted/50 text-foreground">
                  <ChevronRight className="mr-1 h-4 w-4 rotate-90" /> Demo Service
                </Button>
                <div className="pl-6 pt-1">
                  <span className="flex cursor-pointer items-center text-[13px] text-foreground bg-muted/30 px-2 py-1 rounded-md">
                    <span className={`mr-2 font-bold ${methodColors[method] || 'text-foreground'}`}>{method}</span> Active Request
                  </span>
                </div>
              </div>
            </ScrollArea>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-border" />

        {/* --- RIGHT CONTENT AREA --- */}
        <ResizablePanel defaultSize={80}>
          
          {/* Request File Tabs */}
          <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border bg-muted/10 px-2 overflow-x-auto no-scrollbar">
            <div className="group flex h-9 min-w-[150px] max-w-[200px] cursor-pointer items-center justify-between border-t-2 border-t-orange-500 bg-background px-3 text-sm shadow-sm">
              <span className="truncate flex items-center">
                <span className={`mr-2 font-bold text-[11px] ${methodColors[method] || 'text-foreground'}`}>{method}</span> 
                Active Request
              </span>
              <span className="ml-2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                &times;
              </span>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <ResizablePanelGroup direction="vertical">
            
            {/* ====== TOP: REQUEST PANEL ====== */}
            <ResizablePanel defaultSize={50} minSize={30}>
              <div className="flex h-full flex-col">
                
                {/* URL Bar Area */}
                <div className="p-4 flex gap-2 border-b border-border shrink-0 bg-background">
                   <div className="flex h-10 w-full rounded-md border border-input bg-transparent shadow-sm overflow-hidden focus-within:ring-1 focus-within:ring-blue-600">
                      <Select value={method} onChange={(e) => setMethod(e.target.value)} className={`h-full border-0 focus:ring-0 bg-transparent w-[110px] font-bold ${methodColors[method] || 'text-foreground'}`}>
                        {methods.map((m) => (
                          <option key={m} value={m} className={`font-semibold bg-background ${methodColors[m]}`}>{m}</option>
                        ))}
                      </Select>
                      <div className="h-full w-px bg-border shrink-0" />
                      <input 
                        type="text" 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://api.example.com"
                        className="flex-1 bg-transparent px-3 py-2 text-[14px] font-mono outline-none"
                      />
                   </div>
                   <Button onClick={handleSend} className="h-10 bg-blue-600 px-8 hover:bg-blue-700 text-white font-semibold">Send</Button>
                </div>

                {/* Request Configuration Tabs */}
                <Tabs defaultValue="params" className="flex flex-1 flex-col overflow-hidden">
                  <TabsList className="h-10 shrink-0 w-full justify-start rounded-none border-b border-border bg-transparent p-0 gap-2 px-4 no-scrollbar">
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
                        className="relative h-full rounded-none bg-transparent px-4 pb-2 pt-3 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:shadow-[inset_0_-2px_0_0_#f97316] data-[state=active]:text-foreground hover:text-foreground capitalize tracking-normal text-[13px]"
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
                  
                  <ScrollArea className="flex-1">
                    <div className="p-4">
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
                          <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2 cursor-pointer hover:text-foreground">
                            <input 
                              type="radio" 
                              name="bodyType"
                              checked={bodyType === "raw"} 
                              onChange={() => setBodyType("raw")} 
                              className="accent-orange-500 w-3 h-3 cursor-pointer" 
                            /> raw
                          </label>
                          <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2 cursor-pointer hover:text-foreground">
                            <input 
                              type="radio" 
                              name="bodyType"
                              checked={bodyType === "form-data"} 
                              onChange={() => setBodyType("form-data")} 
                              className="accent-orange-500 w-3 h-3 cursor-pointer" 
                            /> x-www-form-urlencoded
                          </label>
                        </div>
                        
                        {bodyType === "raw" && (
                          <Textarea 
                            placeholder="{}" 
                            value={data} 
                            onChange={(e) => setData(e.target.value)} 
                            className="min-h-[200px] font-mono text-[13px] border-border shadow-none focus-visible:ring-1 focus-visible:ring-orange-500"
                          />
                        )}
                        {bodyType === "form-data" && (
                          <RequestTableEditor items={formData} setItems={setFormData} />
                        )}
                      </TabsContent>
                      
                      <TabsContent value="auth" className="mt-0 text-sm text-muted-foreground p-4 text-center border border-border rounded-md bg-muted/10">Authorization settings coming soon.</TabsContent>
                      <TabsContent value="pre" className="mt-0 text-sm text-muted-foreground p-4 text-center border border-border rounded-md bg-muted/10">Pre-request scripts coming soon.</TabsContent>
                      <TabsContent value="post" className="mt-0 text-sm text-muted-foreground p-4 text-center border border-border rounded-md bg-muted/10">Post-request tests coming soon.</TabsContent>
                    </div>
                  </ScrollArea>
                </Tabs>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-border" />

            {/* ====== BOTTOM: RESPONSE PANEL ====== */}
            <ResizablePanel defaultSize={50} minSize={20}>
               <ResponseViewer response={response} />
            </ResizablePanel>
            
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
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

  return (
    <APIClientUI 
      url={url} setUrl={setUrl}
      method={method} setMethod={setMethod}
      data={data} setData={setData}
      bodyType={bodyType} setBodyType={setBodyType}
      formData={formData} setFormData={setFormData}
      trigger={trigger} setTrigger={setTrigger}
      response={response}
      params={params} setParams={setParams}
      headers={headers} setHeaders={setHeaders}
    />
  );
}

export default { render: createRender(App) };
