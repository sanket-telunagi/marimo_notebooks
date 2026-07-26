import React from 'react'
import ReactDOM from 'react-dom/client'
import { TabbedAPIClient } from './widgets/apiClient/index.jsx'

function StandaloneApp() {
  const [url, setUrl] = React.useState("https://jsonplaceholder.typicode.com/todos/1")
  const [method, setMethod] = React.useState("GET")
  const [data, setData] = React.useState("")
  const [bodyType, setBodyType] = React.useState("raw")
  const [trigger, setTrigger] = React.useState(0)
  const [response, setResponse] = React.useState(null)
  const [params, setParams] = React.useState([{key: "", value: "", active: true}])
  const [headers, setHeaders] = React.useState([{key: "", value: "", active: true}])
  const [formData, setFormData] = React.useState([{key: "", value: "", active: true}])
  const [authType, setAuthType] = React.useState("none")
  const [authDetails, setAuthDetails] = React.useState({
    bearerToken: '',
    basicUsername: '',
    basicPassword: '',
    apiKey: '',
    apiValue: '',
    apiAddTo: 'header',
  })

  // Mock fetch behavior for standalone dev
  React.useEffect(() => {
    if (trigger > 0) {
      setResponse({
        status_code: 200,
        text: '{\n  "mock": "response",\n  "message": "Standalone mode activated! Build and run in Marimo to use real backend."\n}',
        json: { mock: "response", message: "Standalone mode activated! Build and run in Marimo to use real backend." },
        time_ms: 12,
        size_bytes: 145
      })
    }
  }, [trigger])

  return (
    <div className="p-8 flex justify-center w-full min-h-screen bg-background text-foreground">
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
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StandaloneApp />
  </React.StrictMode>,
)
