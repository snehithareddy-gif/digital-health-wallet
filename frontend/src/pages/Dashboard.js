import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const userEmail = localStorage.getItem("userEmail");

  // which section is open
  const [activeSection, setActiveSection] = useState("");

  // -------- Upload Reports --------
  const [file, setFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState("");
  const [reports, setReports] = useState([]);
  const [filterDate, setFilterDate] = useState("");

  // -------- Vitals --------
  const [bp, setBp] = useState("");
  const [sugar, setSugar] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [vitals, setVitals] = useState([]);
  const [vitalsMsg, setVitalsMsg] = useState("");

  // protect dashboard
  if (!userEmail) {
    window.location.href = "/login";
  }

  // ---------- Fetch ALL reports ----------
  const fetchReports = () => {
    fetch(`http://localhost:5000/reports/${userEmail}`)
      .then((res) => res.json())
      .then((data) => setReports(data));
  };

  // ---------- Fetch reports by DATE ----------
  const filterReportsByDate = () => {
    if (!filterDate) {
      fetchReports();
      return;
    }

    fetch(`http://localhost:5000/reports/${userEmail}/${filterDate}`)
      .then((res) => res.json())
      .then((data) => setReports(data));
  };

  // ---------- Fetch vitals ----------
  const fetchVitals = () => {
    fetch(`http://localhost:5000/vitals/${userEmail}`)
      .then((res) => res.json())
      .then((data) => setVitals(data));
  };

  useEffect(() => {
    fetchReports();
    fetchVitals();
  }, []);

  // ---------- Upload report ----------
  const handleUpload = () => {
    if (!file) {
      setUploadMsg("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("report", file);
    formData.append("email", userEmail);

    fetch("http://localhost:5000/upload-report", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        setUploadMsg(data.message);
        fetchReports();
      })
      .catch(() => setUploadMsg("Upload failed"));
  };

  // ---------- Save vitals ----------
  const saveVitals = () => {
    fetch("http://localhost:5000/add-vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: userEmail,
        bp,
        sugar,
        heartRate,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setVitalsMsg(data.message);
        setBp("");
        setSugar("");
        setHeartRate("");
        fetchVitals();
      });
  };
  const vitalsChartData = {
  labels: vitals.map((v) => v.date),
  datasets: [
    {
      label: "Sugar Level",
      data: vitals.map((v) => v.sugar),
      borderColor: "red",
      tension: 0.3,
    },
    {
      label: "Heart Rate",
      data: vitals.map((v) => v.heartRate),
      borderColor: "blue",
      tension: 0.3,
    },
  ],
};
  return (
    <div className="app-container">
      <div className="card">
        <h2>Digital Health Wallet</h2>
<p style={{ color: "#555" }}>
  Secure personal health record management
</p>
<p>Welcome {userEmail} 👋</p>

        {/* MAIN BUTTONS */}
        <button onClick={() => setActiveSection("reports")}>
          Health Reports
        </button>

        <button
          className="secondary"
          onClick={() => setActiveSection("vitals")}
        >
          Vitals
        </button>

        <button
          className="secondary"
          onClick={() => {
            localStorage.removeItem("userEmail");
            window.location.href = "/login";
          }}
        >
          Logout
        </button>

        <hr />

        {/* -------- REPORTS SECTION -------- */}
        {activeSection === "reports" && (
          <>
            <h3>Upload Health Report</h3>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <button onClick={handleUpload}>Upload</button>
            <p>{uploadMsg}</p>

            <h3>Filter Reports by Date</h3>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
            <button onClick={filterReportsByDate}>Filter</button>

            <h3>Uploaded Reports</h3>
            {reports.length === 0 && <p>No reports found</p>}
            {reports.map((r) => (
  <div key={r.id} style={{ marginBottom: "12px" }}>
    📄 {r.filename}
    <br />
    <small>Uploaded: {r.uploadedAt}</small>
    <br />
    <a
      href={`http://localhost:5000/uploads/${r.filename}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      Download
    </a>

    <br />

    <input
      placeholder="Share with email"
      onChange={(e) => (r.shareEmail = e.target.value)}
    />

    <button
      onClick={() => {
        fetch("http://localhost:5000/share-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reportId: r.id,
            ownerEmail: userEmail,
            sharedWithEmail: r.shareEmail,
          }),
        })
          .then((res) => res.json())
          .then((data) => alert(data.message));
      }}
    >
      Share
    </button>
  </div>
))}
          </>
        )}

        {/* -------- VITALS SECTION -------- */}
        {activeSection === "vitals" && (
  <>
    <h3>Add Vitals</h3>

    <input
      placeholder="Blood Pressure"
      value={bp}
      onChange={(e) => setBp(e.target.value)}
    />

    <input
      placeholder="Sugar Level"
      value={sugar}
      onChange={(e) => setSugar(e.target.value)}
    />

    <input
      placeholder="Heart Rate"
      value={heartRate}
      onChange={(e) => setHeartRate(e.target.value)}
    />

    <button onClick={saveVitals}>Save Vitals</button>
    <p>{vitalsMsg}</p>

    <h3>Vitals History</h3>
    {vitals.length === 0 && <p>No vitals added yet</p>}
    {vitals.map((v) => (
      <p key={v.id}>
        📅 {v.date} | BP: {v.bp} | Sugar: {v.sugar} | HR: {v.heartRate}
      </p>
    ))}

    {/* 👇 ADD GRAPH RIGHT HERE */}
    <h3>Vitals Trend</h3>

    {vitals.length > 0 && (
      <Line data={vitalsChartData} />
    )}
  </>
)}
      </div>
    </div>
  );
}
<div className="footer">
  Digital Health Wallet © 2025
</div>

export default Dashboard;
