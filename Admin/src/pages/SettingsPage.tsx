import React, { useState } from 'react';
import {
  Key,
  Activity,
  CheckCircle2,
  AlertCircle,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminApi } from '../services/adminApi';

export const SettingsPage: React.FC = () => {
  const {
    apiBaseUrl,
    updateApiBaseUrl,
    apiKey,
    updateApiKey,
  } = useAuth();

  const { showToast } = useToast();

  const [baseUrlInput, setBaseUrlInput] = useState(apiBaseUrl);
  const [apiKeyInput, setApiKeyInput] = useState(apiKey);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    success: boolean;
    message: string;
    latencyMs?: number;
  }>({ tested: false, success: false, message: '' });

  const handleSaveApiConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateApiBaseUrl(baseUrlInput.trim());
    updateApiKey(apiKeyInput.trim());
    showToast('API Configuration saved', 'success');
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    setTestResult({ tested: false, success: false, message: '' });

    const result = await adminApi.testBackendConnection();
    setIsTestingConnection(false);
    setTestResult({
      tested: true,
      success: result.success,
      message: result.message,
      latencyMs: result.latencyMs,
    });

    if (result.success) {
      showToast('Backend connection verified successfully', 'success');
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">System & API Settings</h1>
          <p className="page-subtitle">
            Configure backend integration, admin API credentials, and live REST server connectivity
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* Backend API Connection Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Live Backend REST Connection</h3>
              <p className="card-subtitle">
                Endpoint URL and admin authorization key for Express backend communication
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTestConnection}
              disabled={isTestingConnection}
            >
              <Activity size={15} className={isTestingConnection ? 'spinner' : ''} />
              <span>{isTestingConnection ? 'Testing...' : 'Test Backend Connection'}</span>
            </button>
          </div>

          {testResult.tested && (
            <div
              style={{
                padding: '0.85rem 1.15rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: testResult.success ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                border: `1px solid ${testResult.success ? 'rgba(5, 150, 105, 0.3)' : 'rgba(220, 38, 38, 0.3)'}`,
                color: testResult.success ? 'var(--color-success)' : 'var(--color-danger)',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                marginBottom: '1.25rem',
              }}
            >
              {testResult.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <div>
                <strong>{testResult.success ? 'Connection Successful:' : 'Connection Error:'}</strong>{' '}
                {testResult.message}{' '}
                {testResult.latencyMs !== undefined && testResult.latencyMs > 0 && (
                  <span>({testResult.latencyMs}ms response time)</span>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSaveApiConfig}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  Backend API Base URL (e.g. http://localhost:5000/api)
                </label>
                <div style={{ position: 'relative' }}>
                  <Server
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '2.4rem' }}
                    value={baseUrlInput}
                    onChange={(e) => setBaseUrlInput(e.target.value)}
                    placeholder="http://localhost:5000/api"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Admin Authorization Key / Bearer Token
                </label>
                <div style={{ position: 'relative' }}>
                  <Key
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    type="password"
                    className="form-input"
                    style={{ paddingLeft: '2.4rem' }}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="Admin API Key"
                    required
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Connection Settings
              </button>
            </div>
          </form>
        </div>

        {/* System & Architecture Info */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Portal Technical Specifications</h3>
              <p className="card-subtitle">Framework, build and runtime parameters</p>
            </div>
          </div>

          <div className="form-row" style={{ fontSize: '0.85rem' }}>
            <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Architecture:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Pure REST Backend Integration</strong>
            </div>
            <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Admin Port:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>http://localhost:5174</strong>
            </div>
            <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Public Website Port:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>http://localhost:5173</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
