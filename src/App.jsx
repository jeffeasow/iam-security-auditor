import { useState, useEffect } from "react";

const API_URL = "https://538v6ga527.execute-api.us-east-1.amazonaws.com/findings";

const severityColor = (severity) => {
  switch (severity) {
    case "CRITICAL": return "bg-red-100 text-red-800 border-red-200";
    case "HIGH": return "bg-orange-100 text-orange-800 border-orange-200";
    case "MEDIUM": return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "LOW": return "bg-green-100 text-green-800 border-green-200";
    default: return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const severityBadge = (severity) => {
  switch (severity) {
    case "CRITICAL": return "bg-red-500 text-white";
    case "HIGH": return "bg-orange-500 text-white";
    case "MEDIUM": return "bg-yellow-500 text-white";
    case "LOW": return "bg-green-500 text-white";
    default: return "bg-gray-500 text-white";
  }
};

function SecurityScore({ users }) {
  const total = users.length;
  const safe = users.filter(u => u.severity === "LOW").length;
  const score = total === 0 ? 0 : Math.round((safe / total) * 100);

  return (
    <div className="bg-white rounded-2xl shadow p-6 flex flex-col items-center justify-center">
      <h2 className="text-lg font-semibold text-gray-600 mb-2">Security Score</h2>
      <div className={`text-6xl font-bold mb-2 ${score >= 75 ? "text-green-500" : score >= 50 ? "text-yellow-500" : "text-red-500"}`}>
        {score}%
      </div>
      <p className="text-gray-500 text-sm">{safe} of {total} users are compliant</p>
    </div>
  );
}

function SummaryCards({ users }) {
  const critical = users.filter(u => u.severity === "CRITICAL").length;
  const high = users.filter(u => u.severity === "HIGH").length;
  const medium = users.filter(u => u.severity === "MEDIUM").length;
  const low = users.filter(u => u.severity === "LOW").length;

  return (
    <div className="grid grid-cols-4 gap-4">
      {[
        { label: "Critical", count: critical, color: "bg-red-500" },
        { label: "High", count: high, color: "bg-orange-500" },
        { label: "Medium", count: medium, color: "bg-yellow-500" },
        { label: "Low / Safe", count: low, color: "bg-green-500" },
      ].map(({ label, count, color }) => (
        <div key={label} className="bg-white rounded-2xl shadow p-4 flex flex-col items-center">
          <div className={`${color} text-white text-3xl font-bold rounded-xl w-16 h-16 flex items-center justify-center mb-2`}>
            {count}
          </div>
          <p className="text-gray-600 font-medium">{label}</p>
        </div>
      ))}
    </div>
  );
}

function UserCard({ user, onClick, selected }) {
  const issues = user.issues || [];
  const dangerousActions = user.allowed_dangerous_actions || [];
  const policies = user.policies || [];

  return (
    <div
      onClick={() => onClick(user)}
      className={`cursor-pointer rounded-2xl border-2 p-4 transition-all hover:shadow-md ${selected ? "border-blue-500 bg-blue-50" : severityColor(user.severity)}`}
    >
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg">{user.username}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${severityBadge(user.severity)}`}>
          {user.severity}
        </span>
      </div>
      <p className="text-sm mt-1 opacity-75">{policies.join(", ")}</p>
      <p className="text-sm mt-1">{issues.length} issues · {dangerousActions.length} dangerous actions confirmed</p>
    </div>
  );
}

function UserDetail({ user, onClose }) {
  const [copied, setCopied] = useState(false);
  const issues = user.issues || [];
  const dangerousActions = user.allowed_dangerous_actions || [];
  const policies = user.policies || [];

  const extractPolicy = (remediation) => {
    if (!remediation) return null;
    const match = remediation.match(/RECOMMENDED POLICY:\n```json\n([\s\S]*?)\n```/);
    if (match) return match[1].trim();
    const match2 = remediation.match(/RECOMMENDED POLICY:\n([\s\S]*?)\n\nFIX INSTRUCTIONS/);
    return match2 ? match2[1].trim() : null;
  };

  const extractExplanation = (remediation) => {
    if (!remediation) return null;
    const match = remediation.match(/EXPLANATION:\n([\s\S]*?)\n\nRECOMMENDED POLICY/);
    return match ? match[1].trim() : null;
  };

  const extractSteps = (remediation) => {
    if (!remediation) return null;
    const match = remediation.match(/FIX INSTRUCTIONS:\n([\s\S]*)/);
    return match ? match[1].trim() : null;
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{user.username}</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
      </div>

      <span className={`px-3 py-1 rounded-full text-sm font-bold ${severityBadge(user.severity)}`}>
        {user.severity}
      </span>

      {/* Current Policies */}
      <div className="mt-4">
        <h3 className="font-semibold text-gray-700 mb-2">📋 Current Policies</h3>
        <div className="flex flex-wrap gap-2">
          {policies.map(p => (
            <span key={p} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">{p}</span>
          ))}
        </div>
      </div>

      {/* Issues */}
      {issues.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold text-gray-700 mb-2">⚠️ Issues Detected</h3>
          <div className="space-y-2">
            {issues.map((issue, i) => (
              <div key={i} className={`p-3 rounded-lg border text-sm ${severityColor(issue.severity)}`}>
                {issue.detail}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dangerous Actions */}
      {dangerousActions.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold text-gray-700 mb-2">☠️ Confirmed Dangerous Actions</h3>
          <div className="flex flex-wrap gap-2">
            {dangerousActions.map(a => (
              <span key={a} className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-mono">{a}</span>
            ))}
          </div>
        </div>
      )}

      {/* AI Remediation */}
      {user.remediation && (
        <div className="mt-4">
          <h3 className="font-semibold text-gray-700 mb-2">🤖 AI Remediation</h3>

          {extractExplanation(user.remediation) && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800 mb-3">
              {extractExplanation(user.remediation)}
            </div>
          )}

          {extractPolicy(user.remediation) && (
            <div className="relative">
              <pre className="bg-gray-900 text-green-400 rounded-lg p-4 text-sm overflow-x-auto">
                {extractPolicy(user.remediation)}
              </pre>
              <button
                onClick={() => handleCopy(extractPolicy(user.remediation))}
                className="absolute top-2 right-2 bg-gray-700 hover:bg-gray-600 text-white text-xs px-2 py-1 rounded"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          )}

          {extractSteps(user.remediation) && (
            <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm text-gray-700 whitespace-pre-line">
              {extractSteps(user.remediation)}
            </div>
          )}
        </div>
      )}

      {issues.length === 0 && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700 text-center">
          ✅ This user follows least privilege principles. No action needed.
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, []);

  const filteredUsers = users
    .filter(u => filter === "ALL" || u.severity === filter)
    .filter(u => u.username.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-2xl font-bold text-gray-500">🔍 Loading scan results...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">🔐 IAM Security Auditor</h1>
        <p className="text-gray-500 mt-1">Automated IAM permission scanner with AI-powered remediation</p>
      </div>

      {/* Score + Summary */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="col-span-1">
          <SecurityScore users={users} />
        </div>
        <div className="col-span-4">
          <SummaryCards users={users} />
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by username..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${filter === f ? "bg-blue-500 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className={`grid gap-4 ${selectedUser ? "grid-cols-2" : "grid-cols-1"}`}>
        <div className="space-y-3">
          {filteredUsers.map(user => (
            <UserCard
              key={user.id}
              user={user}
              onClick={setSelectedUser}
              selected={selectedUser?.id === user.id}
            />
          ))}
        </div>
        {selectedUser && (
          <UserDetail user={selectedUser} onClose={() => setSelectedUser(null)} />
        )}
      </div>
    </div>
  );
}