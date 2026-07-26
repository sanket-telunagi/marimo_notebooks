// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

export const parsePostmanCollection = (jsonData) => {
  if (!jsonData.info || !jsonData.info.schema.includes('postman')) {
    throw new Error('Invalid Postman Collection file');
  }

  const flatRequests = [];

  const processItems = (items) => {
    for (const item of items) {
      if (item.item) {
        // It's a folder, recurse
        processItems(item.item);
      } else {
        // It's a request
        const req = item.request;
        if (!req) continue;
        
        let url = "";
        let params = [{ id: generateId(), key: '', value: '', active: false }];
        
        if (typeof req.url === 'string') {
          url = req.url;
        } else if (req.url) {
          url = req.url.raw || "";
          if (req.url.query) {
            params = req.url.query.map(q => ({
              id: generateId(),
              key: q.key || '',
              value: q.value || '',
              active: q.disabled !== true
            }));
            // Ensure there's at least one empty row
            params.push({ id: generateId(), key: '', value: '', active: false });
          }
        }

        const headers = req.header ? req.header.map(h => ({
          id: generateId(),
          key: h.key || '',
          value: h.value || '',
          active: h.disabled !== true
        })) : [];
        headers.push({ id: generateId(), key: '', value: '', active: false });

        let authType = 'none';
        let authDetails = {
          bearerToken: '',
          basicUsername: '',
          basicPassword: '',
          apiKey: '',
          apiValue: '',
          apiAddTo: 'header'
        };

        if (req.auth) {
          authType = req.auth.type;
          if (req.auth.type === 'bearer' && req.auth.bearer) {
            const token = req.auth.bearer.find(a => a.key === 'token');
            if (token) authDetails.bearerToken = token.value;
          } else if (req.auth.type === 'basic' && req.auth.basic) {
            const user = req.auth.basic.find(a => a.key === 'username');
            const pass = req.auth.basic.find(a => a.key === 'password');
            if (user) authDetails.basicUsername = user.value;
            if (pass) authDetails.basicPassword = pass.value;
          } else if (req.auth.type === 'apikey' && req.auth.apikey) {
            const key = req.auth.apikey.find(a => a.key === 'key');
            const val = req.auth.apikey.find(a => a.key === 'value');
            const inType = req.auth.apikey.find(a => a.key === 'in');
            if (key) authDetails.apiKey = key.value;
            if (val) authDetails.apiValue = val.value;
            if (inType) authDetails.apiAddTo = inType.value;
          }
        }

        let bodyType = 'raw';
        let data = '';
        let formData = [{ id: generateId(), key: '', value: '', active: false }];

        if (req.body) {
          if (req.body.mode === 'raw') {
            data = req.body.raw || '';
          } else if (req.body.mode === 'urlencoded') {
            bodyType = 'form-data';
            formData = req.body.urlencoded.map(f => ({
              id: generateId(),
              key: f.key || '',
              value: f.value || '',
              active: f.disabled !== true
            }));
            formData.push({ id: generateId(), key: '', value: '', active: false });
          }
        }

        flatRequests.push({
          id: generateId(),
          name: item.name || 'Untitled Request',
          method: req.method || 'GET',
          url,
          params,
          headers,
          authType,
          authDetails,
          bodyType,
          data,
          formData,
          response: null
        });
      }
    }
  };

  processItems(jsonData.item || []);
  return flatRequests;
};
