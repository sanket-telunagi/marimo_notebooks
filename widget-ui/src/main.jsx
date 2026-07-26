import React from 'react'
import ReactDOM from 'react-dom/client'
import { APIClientUI } from './widgets/apiClient/index.jsx'

function StandaloneApp() {
  const [url, setUrl] = React.useState("https://jsonplaceholder.typicode.com/todos/1")
  const [method, setMethod] = React.useState("GET")
  const [data, setData] = React.useState("")
  const [bodyType, setBodyType] = React.useState("raw")
  const [trigger, setTrigger] = React.useState(0)
  const [response, setResponse] = React.useState({
    status_code: 200,
    text: '{\n  "userId": 1,\n  "id": 1,\n  "title": "delectus aut autem",\n  "completed": false\n}',
    json: { userId: 1, id: 1, title: "delectus aut autem", completed: false },
    time_ms: 42,
    size_bytes: 83
  })
  const [params, setParams] = React.useState([{key: "", value: "", active: true}])
  const [headers, setHeaders] = React.useState([{key: "", value: "", active: true}])
  const [formData, setFormData] = React.useState([{key: "", value: "", active: true}])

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
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StandaloneApp />
  </React.StrictMode>,
)
