// credit-frontend/src/components/dashboards/AdminUserDashboards.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import client from '../../api/client';
import './dashboard.css';

/* ---------- Helpers ---------- */
const COLORS = ['#4CAF50', '#FFB020', '#EF4444'];

function computeMockMLScore(values: Record<string, number>) {
  const weights: Record<string, number> = {
    age: -0.5,
    annualIncome: 0.00005,
    loanAmount: -0.0001,
    propertyValue: 0.00002,
    emiToIncome: -30,
    creditScore: 0.08,
    defaults: -15,
    utilization: -20,
    existingEmis: -5,
    dti: -25,
    savingsRatio: 25,
    residenceStability: 4,
    jobStability: 5,
    bankingStability: 6,
    turnover: 0.00002,
    profitMargin: 0.3,
    hardInquiries: -3,
    paymentHistory: 3,
  };

  let score = 50;
  for (const k in weights) {
    if (values[k] !== undefined && !isNaN(values[k])) score += weights[k] * Number(values[k]);
  }
  score = Math.round(Math.max(0, Math.min(100, score)));
  return score;
}
function riskLevelFromScore(score: number) {
  if (score >= 75) return 'Low';
  if (score >= 40) return 'Medium';
  return 'High';
}
function recommendationFromScore(score: number) {
  if (score >= 75) return 'Approve';
  if (score >= 50) return 'Review';
  return 'Reject';
}

/* ---------- Demo chart data ---------- */
const activityData = [
  { month: 'Jul', value: 400 },
  { month: 'Aug', value: 540 },
  { month: 'Sep', value: 610 },
  { month: 'Oct', value: 700 },
  { month: 'Nov', value: 880 },
];
const pieData = [
  { name: 'Approved', value: 45 },
  { name: 'Pending', value: 30 },
  { name: 'Rejected', value: 25 },
];

/* ---------- UserForm: isolated (local state) ---------- */
const UserForm: React.FC<{ onSubmitted?: () => void }> = ({ onSubmitted }) => {
  const [applicantName, setApplicantName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [propertyValue, setPropertyValue] = useState('');
  const [projectInfo, setProjectInfo] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadedDocumentsMeta, setUploadedDocumentsMeta] = useState<{ name: string; url: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [mlPreview, setMlPreview] = useState<{ score: number | null; risk: string | null; recommendation: string | null }>({
    score: null,
    risk: null,
    recommendation: null,
  });

  // Debounced ML preview
  useEffect(() => {
    let cancelled = false;
    const numeric = {
      age: Number(age || 0),
      annualIncome: Number(annualIncome || 0),
      loanAmount: Number(loanAmount || 0),
      propertyValue: Number(propertyValue || 0),
    };

    const call = async () => {
      try {
        // Backend should accept partial features; it returns {score, riskLevel, recommendation}
        const res = await client.post('/ml/score', numeric);
        if (cancelled) return;
        const { score, riskLevel, recommendation } = res.data;
        setMlPreview({ score, risk: riskLevel, recommendation });
      } catch (err) {
        if (cancelled) return;
        // fallback to client-side mock only for UI convenience (not persisted)
        const score = computeMockMLScore(numeric);
        setMlPreview({ score, risk: riskLevelFromScore(score), recommendation: recommendationFromScore(score) });
      }
    };

    const id = setTimeout(call, 600);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [age, annualIncome, loanAmount, propertyValue]);

  // File handler (keeps meta URLs only for preview; files in memory for upload)
  const onFilesSelected = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    const meta = arr.map((f) => ({ name: f.name, url: URL.createObjectURL(f) }));
    setUploadedFiles((p) => [...p, ...arr]);
    setUploadedDocumentsMeta((p) => [...p, ...meta]);
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        id: 'APP-' + Math.random().toString(36).slice(2, 9).toUpperCase(),
        applicantName,
        age,
        gender,
        location,
        employmentType,
        annualIncome,
        loanAmount,
        propertyValue,
        projectInfo,
        uploadedDocumentsMeta,
        // backend will compute or populate sensitive/admin fields
        status: 'Submitted',
        submittedAt: new Date().toISOString(),
      };

      const fd = new FormData();
      fd.append('payload', JSON.stringify(payload));
      uploadedFiles.forEach((f) => fd.append('documents', f));

      // Strict API-only: no localStorage fallback
      await client.post('/applications', fd, { headers: { 'Content-Type': 'multipart/form-data' } });

      // Optionally clear files and form or keep them per your UX choice
      setUploadedFiles([]);
      setUploadedDocumentsMeta([]);
      // reset file inputs (DOM)
      document.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((el) => (el.value = ''));

      if (onSubmitted) onSubmitted();
      alert('Application submitted. Admin will review and update status.');
    } catch (err: any) {
      console.error('Submit failed', err);
      // show a clear error (no silent fallback)
      alert(
        'Failed to submit application to server. Please check your network or backend. Error: ' +
          (err?.response?.data?.detail || err.message || 'Unknown')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-root">
      <div className="dashboard-container">
        <main className="card">
          <h3>User Loan Application</h3>

          <label className="label" style={{ marginTop: 12 }}>
            Applicant Name
          </label>
          <input className="input" value={applicantName} onChange={(e) => setApplicantName(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Age
          </label>
          <input type="number" className="input" value={age} onChange={(e) => setAge(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Gender
          </label>
          <select className="input" value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>

          <label className="label" style={{ marginTop: 12 }}>
            Location
          </label>
          <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Employment Type
          </label>
          <select className="input" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
            <option value="">Select</option>
            <option>Salaried</option>
            <option>Self-Employed</option>
            <option>Business</option>
            <option>Unemployed</option>
          </select>

          <label className="label" style={{ marginTop: 12 }}>
            Annual Income (₹)
          </label>
          <input type="number" className="input" value={annualIncome} onChange={(e) => setAnnualIncome(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Loan Amount (₹)
          </label>
          <input type="number" className="input" value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Property Value (₹)
          </label>
          <input type="number" className="input" value={propertyValue} onChange={(e) => setPropertyValue(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Project Info (optional)
          </label>
          <textarea className="textarea" value={projectInfo} onChange={(e) => setProjectInfo(e.target.value)} />

          <label className="label" style={{ marginTop: 12 }}>
            Upload Documents (ID, bank statements)
          </label>
          <input type="file" multiple className="input" onChange={(e) => onFilesSelected(e.target.files)} />
          <div className="file-list">
            {uploadedDocumentsMeta.map((d, i) => (
              <div className="file-item" key={i}>
                <a href={d.url} target="_blank" rel="noreferrer">
                  {d.name}
                </a>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18 }}>
            <div className="ml-preview">
              <div className="ml-score">Score: {mlPreview.score ?? '—'}</div>
              <div
                className={`ml-badge ${mlPreview.score !== null ? (mlPreview.score >= 75 ? 'ml-low' : mlPreview.score >= 40 ? 'ml-med' : 'ml-high') : ''}`}
              >
                {mlPreview.risk ?? '—'}
              </div>
            </div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={submit} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </main>
      </div>
    </div>
  );
};

/* ---------- Parent component: AdminUserDashboards ---------- */
const AdminUserDashboards: React.FC<{ initialView?: 'user' | 'admin' }> = ({ initialView = 'user' }) => {
  const [view, setView] = useState<'user' | 'admin'>(initialView);

  const [applications, setApplications] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [loadingApps, setLoadingApps] = useState(false);

  // fetch applications from Django backend (no local fallback)
  useEffect(() => {
    if (view !== 'admin') return;
    let mounted = true;
    const load = async () => {
      setLoadingApps(true);
      try {
        const res = await client.get('/applications'); // backend must expose this
        if (!mounted) return;
        setApplications(res.data || []);
      } catch (err: any) {
        console.error('Failed to fetch applications', err);
        alert('Error loading applications from server. Check backend or network. ' + (err?.response?.data?.detail || err.message || ''));
      } finally {
        if (mounted) setLoadingApps(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [view]);

  const changeStatus = useCallback(
    async (id: string, status: string, comments = '') => {
      try {
        await client.patch(`/applications/${id}/status`, { status, comments });
        // refresh list after change
        const res = await client.get('/applications');
        setApplications(res.data || []);
        if (selectedApp && selectedApp.id === id) setSelectedApp({ ...selectedApp, status, comments, updatedAt: new Date().toISOString() });
      } catch (err: any) {
        console.error('Change status failed', err);
        alert('Failed to update status. ' + (err?.response?.data?.detail || err.message || ''));
      }
    },
    [selectedApp]
  );

  const AdminPanel = useMemo(
    () => (
      <div className="dashboard-root">
        <div className="dashboard-container">
          <header className="dashboard-header">
            <h2 className="dashboard-title">Admin Dashboard</h2>
            <div>
              <button className="switch-btn" onClick={() => setView('user')}>
                Switch to User
              </button>
            </div>
          </header>

          <div className="grid-3">
            <div className="card">
              <h3 className="small">Applications Queue</h3>
              <div style={{ overflow: 'auto', maxHeight: 420 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Applicant</th>
                      <th>ML Score</th>
                      <th>Risk</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingApps && (
                      <tr>
                        <td colSpan={6} className="small">
                          Loading...
                        </td>
                      </tr>
                    )}
                    {!loadingApps && applications.length === 0 && (
                      <tr>
                        <td colSpan={6} className="small">
                          No applications yet.
                        </td>
                      </tr>
                    )}
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td>{app.id}</td>
                        <td>{app.applicantName || '—'}</td>
                        <td>{app.mlScore ?? '—'}</td>
                        <td>{app.riskLevel ?? '—'}</td>
                        <td>{app.status ?? 'Submitted'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="btn btn-ghost" onClick={() => setSelectedApp(app)} style={{ marginRight: 8 }}>
                            View
                          </button>
                          <button className="btn" style={{ background: '#16a34a', color: '#fff', marginRight: 8 }} onClick={() => changeStatus(app.id, 'Approved')}>
                            Approve
                          </button>
                          <button className="btn" style={{ background: '#dc2626', color: '#fff' }} onClick={() => changeStatus(app.id, 'Rejected')}>
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="card">
              <h4 className="small">Overview</h4>
              <div style={{ marginTop: 12 }}>
                <div className="small">Total Applications</div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{applications.length}</div>
                <div className="small" style={{ marginTop: 10 }}>
                  Pending: {applications.filter((a) => a.status === 'Submitted' || a.status === 'Pending').length}
                </div>
              </div>

              <div style={{ marginTop: 18 }}>
                <ResponsiveContainer width="100%" height={120}>
                  <LineChart data={activityData}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div style={{ marginTop: 12 }}>
                <PieChart width={200} height={140}>
                  <Pie data={pieData} dataKey="value" innerRadius={20} outerRadius={50} label>
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </div>
            </aside>
          </div>

          {selectedApp && (
            <div style={{ marginTop: 16 }} className="card">
              <h4 className="small">Application: {selectedApp.id}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <div className="small">Applicant Details</div>
                  <div className="small">Name: {selectedApp.applicantName}</div>
                  <div className="small">Age: {selectedApp.age}</div>
                  <div className="small">Gender: {selectedApp.gender}</div>
                  <div className="small">Location: {selectedApp.location}</div>
                </div>

                <div>
                  <div className="small">Loan & Property</div>
                  <div className="small">Annual Income: ₹{Number(selectedApp.annualIncome || 0).toLocaleString()}</div>
                  <div className="small">Loan Amount: ₹{Number(selectedApp.loanAmount || 0).toLocaleString()}</div>
                  <div className="small">Property Value: ₹{Number(selectedApp.propertyValue || 0).toLocaleString()}</div>
                </div>

                <div>
                  <div className="small">Uploaded Documents</div>
                  {selectedApp.uploadedDocuments?.length ? (
                    <ul>
                      {selectedApp.uploadedDocuments.map((d: any, i: number) => (
                        <li key={i}>
                          <a href={d.url} target="_blank" rel="noreferrer">
                            {d.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : selectedApp.uploadedDocumentsMeta?.length ? (
                    <ul>
                      {selectedApp.uploadedDocumentsMeta.map((d: any, i: number) => (
                        <li key={i}>
                          <a href={d.url} target="_blank" rel="noreferrer">
                            {d.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="small">No documents uploaded</div>
                  )}
                </div>

                <div>
                  <div className="small">ML Risk</div>
                  <div className="small">Score: {selectedApp.mlScore ?? '—'}</div>
                  <div className="small">Risk Level: {selectedApp.riskLevel ?? '—'}</div>
                  <div className="small">Recommendation: {selectedApp.recommendation ?? '—'}</div>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <textarea className="input" placeholder="Add comments..." defaultValue={selectedApp.comments || ''} onBlur={(e) => setSelectedApp((s: any) => ({ ...s, comments: e.target.value }))} />
                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" onClick={() => changeStatus(selectedApp.id, 'Approved', selectedApp.comments)}>
                    Approve
                  </button>
                  <button className="btn" style={{ background: '#f59e0b', color: '#000' }} onClick={() => changeStatus(selectedApp.id, 'Review', selectedApp.comments)}>
                    Review
                  </button>
                  <button className="btn" style={{ background: '#dc2626', color: '#fff' }} onClick={() => changeStatus(selectedApp.id, 'Rejected', selectedApp.comments)}>
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
    ,
    [applications, loadingApps, selectedApp, changeStatus]
  );

  return (
    <div>
      {view === 'admin' ? (
        AdminPanel
      ) : (
        <div>
          <header style={{ padding: '28px 28px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ margin: 0, fontSize: 28 }}>Application</h1>
              <div>
                <button className="switch-btn" onClick={() => setView('admin')}>
                  Switch to Admin
                </button>
              </div>
            </div>
          </header>
          <UserForm onSubmitted={() => { /* optionally refresh admin list if desired */ }} />
        </div>
      )}
    </div>
  );
};

export default AdminUserDashboards;
