import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import api from '../lib/api';


const ProjectTracker: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  
  const [app, setApp] = useState<any>(null);
  const [loadingApp, setLoadingApp] = useState(true);
  
  const [inputGithub, setInputGithub] = useState('');
  const [savedGithub, setSavedGithub] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isWebhookActive, setIsWebhookActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const appId = params.id || (location.state as any)?.application?.id;
    const loadApp = async () => {
        if (appId) {
            setLoadingApp(true);
            try {
                // Use data from previous page if available, otherwise fetch
                const appData = (location.state as any)?.application;
                if (appData && String(appData.id) === String(appId)) {
                    setApp(appData);
                } else {
                    const res: any = await api.get(`/applications/${appId}`);
                    setApp(res.data);
                }
            } catch (err) { 
                console.error("Failed to load application data", err); 
            } finally { 
                setLoadingApp(false); 
            }
        } else {
            setLoadingApp(false);
        }
    };
    loadApp();
  }, [params.id, location.state]);

  // Effect to sync app data to local state once app is loaded
  useEffect(() => {
    if (app) {
        const link = app.github_link ?? app.githubLink ?? null;
        if (link) {
            setSavedGithub(link);
            setInputGithub(link);
        }
        if (app.webhook_active) {
            setIsWebhookActive(true);
        }
    }
  }, [app]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get('github_setup') === 'success') {
      setIsWebhookActive(true);
      // Clean the URL parameters after successfully processing them
      navigate(location.pathname, { replace: true });
    }
  }, [location.search, location.pathname, navigate]);

  const saveGithubLink = async () => {
    setIsSaving(true);
    try {
      await api.post(`/tracker/update-github/${app.id}`, { github_link: inputGithub });
      setSavedGithub(inputGithub);
    } catch (err) {
      console.error('Could not persist github link to backend', err);
      alert('Failed to save GitHub link.');
    } finally {
      setIsSaving(false);
    }
  };

  const connectWithGithub = () => {
    // Save the repo if needed, then mark webhook as active locally (no external redirect)
    const doConnect = async () => {
      setIsConnecting(true);
      try {
        if (!savedGithub && inputGithub) {
          await saveGithubLink();
        }
        // Mark as connected in UI and local state; server-side webhook creation is disabled for now
        setIsWebhookActive(true);
      } catch (err) {
        console.error('Failed to connect repo', err);
        alert('Failed to connect repository.');
      } finally {
        setIsConnecting(false);
      }
    };

    if (!savedGithub && !inputGithub) {
      alert('Please save the GitHub repository link first.');
      return;
    }

    doConnect();
  };
  
  const runFeatureCheck = async () => {
    if (!savedGithub) return alert('Please connect a GitHub repository first.');
    setIsConnecting(true);
    try {
      // Trigger the server-side feature check (this may take ~15s per milestone)
      const res: any = await api.post(`/tracker/run-feature-check/${app.id}`, { repo: savedGithub });
      // After the check completes, refresh application data so milestone statuses reflect DB changes
      try {
        const resAll: any = await api.get('/applications/worker/me');
        const apps: any[] = resAll.data || [];
        const refreshed = apps.find(a => String(a.id) === String(app.id));
        if (refreshed) {
          setApp(refreshed);
          const link = refreshed.github_link ?? refreshed.githubLink ?? null;
          if (link) {
            setSavedGithub(link);
            setInputGithub(link);
          }
        }
      } catch (err) {
        console.warn('Failed to refresh app after feature check', err);
      }

      // Show a user-friendly summary if backend responded with completed/total
      if (res.data && (res.data.completed !== undefined || res.data.message)) {
        const msg = res.data.message ?? `Completed: ${res.data.completed ?? 0}, Total Payout: ${res.data.total ?? 0}`;
        alert(`Feature check completed: ${msg}`);
      } else {
        alert('Feature check completed.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to start feature check.');
    } finally {
      setIsConnecting(false);
    }
  };

  if (loadingApp) {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <p>Loading Project...</p>
        </div>
    );
  }
  
  if (!app) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-3xl mx-auto py-16 text-center">
          <h2 className="text-2xl font-bold">Project Not Found</h2>
          <p className="mt-4">Please go back to your dashboard and select a valid project.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-semibold">{app.objective}</h2>
              <p className="text-gray-600 mt-1">{app.description}</p>
            </div>
            <button className="btn-secondary" onClick={() => navigate(-1)}>Back</button>
          </div>

          <div className="mt-6 border-t pt-6">
            <h3 className="text-lg font-semibold">Connect Repository</h3>
            <p className="text-sm text-gray-500 mt-1">Link your GitHub repository to enable automated milestone tracking from your commits.</p>
            
            <div className="mt-4">
              <label htmlFor="github-repo" className="block text-sm font-medium text-gray-700">GitHub Repository URL</label>
              <div className="mt-1 flex rounded-md shadow-sm">
                <input id="github-repo" className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border" value={inputGithub} onChange={e => setInputGithub(e.target.value)} placeholder="https://github.com/owner/repo" disabled={!!savedGithub} />
                {!savedGithub && <button className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700" onClick={saveGithubLink} disabled={isSaving || !inputGithub}>{isSaving ? 'Saving...' : 'Save'}</button>}
              </div>
            </div>

            {(isWebhookActive) ? (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                <div className="flex"><div className="flex-shrink-0"><svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg></div><div className="ml-3"><h3 className="text-sm font-medium text-green-800">Repository Connected</h3><div className="mt-2 text-sm text-green-700"><p>Webhook is active. Commits to <a href={savedGithub!} target="_blank" rel="noreferrer" className="font-bold underline">{savedGithub}</a> will be tracked.</p></div></div></div>
              </div>
            ) : (
              <div className="mt-4"><button className="w-full inline-flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-800 hover:bg-gray-900 disabled:opacity-50" onClick={connectWithGithub} disabled={isConnecting || (!savedGithub && !inputGithub)}><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.168 6.839 9.492.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.031-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.03 1.595 1.03 2.688 0 3.848-2.338 4.695-4.566 4.942.359.308.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.001 10.001 0 0022 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" /></svg>{isConnecting ? 'Redirecting to GitHub...' : 'Install GitHub App & Connect'}</button></div>
            )}
          </div>

          <div className="mt-6 border-t pt-6">
            <h3 className="font-semibold">Milestones</h3>
            {app.milestones && app.milestones.length > 0 ? (
                <ul className="mt-2 space-y-2">{app.milestones.map((m: any, idx: number) => (<li key={m.id} className="border rounded p-3"><div className="flex justify-between"><div><div className="font-medium">{idx + 1}. {m.description}</div><div className="text-sm text-gray-500">Due: {new Date(m.due_date).toLocaleDateString()}</div></div><div className="text-right"><div className="font-semibold">${Number(m.payout_amount).toLocaleString()}</div><div className="text-sm text-gray-500">Status: {m.status}</div></div></div></li>))}</ul>
            ) : (
                <div className="p-3 bg-gray-50 rounded mt-2">No milestones found.</div>
            )}
          </div>

          <div className="mt-6 border-t pt-6 flex gap-3">
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50" onClick={runFeatureCheck} disabled={!savedGithub}>Run Feature Check Manually</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectTracker;

