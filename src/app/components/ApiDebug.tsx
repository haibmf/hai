import { useState } from 'react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

export function ApiDebug() {
  const [testResult, setTestResult] = useState<string>('');
  const [testing, setTesting] = useState(false);

  const testApiConnection = async () => {
    setTesting(true);
    setTestResult('Testing...');

    const apiBase = `https://${projectId}.supabase.co/functions/v1/make-server-f25f69ec`;
    
    try {
      console.log('Testing API connection to:', apiBase);
      console.log('Project ID:', projectId);
      console.log('Anon Key (first 20 chars):', publicAnonKey.substring(0, 20) + '...');

      const response = await fetch(`${apiBase}/health`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        const data = await response.json();
        console.log('Health check response:', data);
        setTestResult(`✅ API Connected! Status: ${JSON.stringify(data)}`);
      } else {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        setTestResult(`❌ API Error: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('Connection error:', error);
      setTestResult(`❌ Connection Failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 bg-white border-2 border-orange-500 rounded-lg p-4 shadow-lg max-w-sm z-50">
      <h3 className="font-bold mb-2 text-sm">API Debug Panel</h3>
      <div className="text-xs mb-2 space-y-1">
        <div><strong>Project:</strong> {projectId}</div>
        <div><strong>Endpoint:</strong> /functions/v1/make-server-f25f69ec</div>
      </div>
      <button
        onClick={testApiConnection}
        disabled={testing}
        className="w-full bg-orange-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-orange-700 disabled:opacity-50 mb-2"
      >
        {testing ? 'Testing...' : 'Test API Connection'}
      </button>
      {testResult && (
        <div className={`text-xs p-2 rounded ${
          testResult.startsWith('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {testResult}
        </div>
      )}
    </div>
  );
}
