import { useState } from "react";

const API = "http://localhost:8080/api";

export default function ApiTester() {
  const [output, setOutput] = useState(null);
  const [file, setFile] = useState(null);

  const [username, setUsername] = useState("testuser");
  const [password, setPassword] = useState("123456");
  const [mis, setMis] = useState("123");
  const [materialId, setMaterialId] = useState("");

  const show = async (res) => {
    const text = await res.text();
    try {
      setOutput(JSON.parse(text));
    } catch {
      setOutput(text);
    }
  };

  const register = async () => {
    const res = await fetch(`${API}/user/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, mis }),
    });
    show(res);
  };

  const login = async () => {
    const params = new URLSearchParams();
    params.append("username", username);
    params.append("password", password);

    const res = await fetch(`${API}/user/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params,
    });
    show(res);
  };

  const logout = async () => {
    const res = await fetch(`${API}/user/logout`, {
      method: "POST",
      credentials: "include",
    });
    show(res);
  };

  const uploadMaterial = async () => {
    const formData = new FormData();
    formData.append("materialFile", file);

    const res = await fetch(`${API}/materials/new`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    show(res);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-3xl mx-auto space-y-6">

        <h1 className="text-3xl font-bold text-center text-blue-400">
          🚀 API Tester
        </h1>

        {/* USER CARD */}
        <div className="bg-slate-800 p-5 rounded-xl shadow-lg space-y-3">
          <h2 className="text-xl font-semibold">User</h2>

          <input
            className="w-full p-2 rounded bg-slate-700 outline-none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
          />

          <input
            className="w-full p-2 rounded bg-slate-700 outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />

          <input
            className="w-full p-2 rounded bg-slate-700 outline-none"
            value={mis}
            onChange={(e) => setMis(e.target.value)}
            placeholder="MIS"
          />

          <div className="flex flex-wrap gap-2">
            <button onClick={register} className="btn">Register</button>
            <button onClick={login} className="btn bg-green-600 hover:bg-green-700">Login</button>
            <button onClick={logout} className="btn bg-red-600 hover:bg-red-700">Logout</button>
          </div>
        </div>

        {/* MATERIAL CARD */}
        <div className="bg-slate-800 p-5 rounded-xl shadow-lg space-y-3">
          <h2 className="text-xl font-semibold">Material Upload</h2>

          <input
            type="file"
            className="w-full text-sm"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <button onClick={uploadMaterial} className="btn bg-purple-600 hover:bg-purple-700">
            Upload File
          </button>
        </div>

        {/* MATERIAL ID */}
        <div className="bg-slate-800 p-5 rounded-xl shadow-lg space-y-3">
          <h2 className="text-xl font-semibold">Material ID</h2>

          <input
            className="w-full p-2 rounded bg-slate-700 outline-none"
            value={materialId}
            onChange={(e) => setMaterialId(e.target.value)}
            placeholder="Material ID"
          />
        </div>

        {/* OUTPUT */}
        <div className="bg-black p-4 rounded-xl max-h-96 overflow-auto">
          <h2 className="text-lg font-semibold mb-2">Response</h2>
          <pre className="text-sm text-green-400">
            {JSON.stringify(output, null, 2)}
          </pre>
        </div>

      </div>

      {/* BUTTON STYLE */}
      <style>
        {`
          .btn {
            @apply px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition;
          }
        `}
      </style>
    </div>
  );
}