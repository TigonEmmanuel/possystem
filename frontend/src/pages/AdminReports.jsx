import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const TIMEFRAMES = ["daily", "weekly", "monthly", "yearly"];

function getPeriodKey(date, timeframe) {
  const d = new Date(date);
  if (timeframe === "daily") {
    return d.toISOString().slice(0, 10); // YYYY-MM-DD
  }
  if (timeframe === "weekly") {
    // ISO week-year e.g. 2024-W12
    const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
    return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }
  if (timeframe === "monthly") {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; // YYYY-MM
  }
  return String(d.getFullYear());
}

function aggregateByPeriod(sales, timeframe, cashierFilter) {
  const map = new Map();
  for (const s of sales) {
    if (cashierFilter && cashierFilter !== "All" && s.cashier !== cashierFilter)
      continue;
    const key = getPeriodKey(s.date, timeframe);
    map.set(key, (map.get(key) || 0) + (s.total || 0));
  }
  // sort keys chronologically
  const keys = Array.from(map.keys()).sort();
  return { keys, values: keys.map((k) => map.get(k)) };
}

function sampleSales() {
  // deterministic sample data for demo and fallback
  const cashiers = ["Alice", "Bob", "Carol", "Dave"];
  const products = ["Coffee", "Sandwich", "Cake", "Juice"];
  const now = new Date();
  const days = 90; // last 90 days
  const out = [];
  for (let i = 0; i < days; i++) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const salesCount = 3 + (i % 5);
    for (let j = 0; j < salesCount; j++) {
      const cashier = cashiers[(i + j) % cashiers.length];
      const total = 5 + ((i + j) % 10) * 2 + (Math.floor(i / 7) % 3);
      out.push({ id: `${i}-${j}`, cashier, date: day.toISOString(), total });
    }
  }
  return out;
}

export default function AdminReports() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [timeframe, setTimeframe] = useState("monthly");
  const [cashier, setCashier] = useState("All");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [loggedInRole, setLoggedInRole] = useState(null);
  const [todayTotals, setTodayTotals] = useState(null);
  const [cashiers, setCashiers] = useState(["All"]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // Preferred server endpoint (may not exist). Try gracefully and fallback.
        const res = await API.get("/reports/sales");
        if (res && res.data && Array.isArray(res.data)) {
          setSales(res.data);
        } else {
          throw new Error("Unexpected response");
        }
      } catch (e) {
        // fallback: try a generic sales endpoint
        try {
          const r2 = await API.get("/sales");
          if (r2 && r2.data && Array.isArray(r2.data)) {
            setSales(r2.data);
          } else {
            throw new Error("no sales endpoint");
          }
        } catch (_err) {
          // final fallback: local sample data so charts render
          setSales(sampleSales());
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const r = await API.get("/reports/totals/today");
        if (r && r.data) setTodayTotals(r.data);
      } catch (e) {
        // ignore — optional feature
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const me = await API.get("/auth/me");
        if (me && me.data) {
          const username = me.data.username;
          const role = me.data.role;
          setLoggedInUser(username || null);
          setLoggedInRole(role || null);

          // If the logged-in user is a cashier, use the exact backend username
          // (the sales data uses cashier usernames) and restrict options to that
          // cashier so analytics reflect the logged-in user.
          if (role === "CASHIER" && username) {
            setCashier(username);
            setCashiers([username]);
          }
        }
      } catch (e) {
        // not logged in or endpoint unavailable — leave default
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      // If a cashier is logged in, do not override the cashier-only option
      if (loggedInRole === "CASHIER" && loggedInUser) return;

      try {
        const r = await API.get("/users/cashiers");
        if (r && r.data && Array.isArray(r.data)) {
          setCashiers(["All", ...r.data]);
          return;
        }
      } catch (e) {
        // ignore and fallback to deriving from sales
      }

      // fallback: derive from sales data
      const set = new Set(sales.map((s) => s.cashier));
      setCashiers(["All", ...Array.from(set)]);
    })();
  }, [sales, loggedInRole, loggedInUser]);

  const agg = useMemo(
    () => aggregateByPeriod(sales, timeframe, cashier),
    [sales, timeframe, cashier],
  );

  const chartData = useMemo(() => {
    return {
      labels: agg.keys,
      datasets: [
        {
          label:
            cashier === "All"
              ? `Sales (${timeframe})`
              : `${cashier} (${timeframe})`,
          data: agg.values,
          backgroundColor: "rgba(54, 162, 235, 0.6)",
        },
      ],
    };
  }, [agg, timeframe, cashier]);

  // additional analysis: totals per cashier (top performers)
  const totalsPerCashier = useMemo(() => {
    const map = new Map();
    for (const s of sales)
      map.set(s.cashier, (map.get(s.cashier) || 0) + (s.total || 0));
    const arr = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return arr;
  }, [sales]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Sales Reports & Analytics</h2>
      {loading && <p>Loading sales data...</p>}

      {todayTotals && (
        <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
          <div
            style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}
          >
            <div style={{ fontSize: 12, color: "#666" }}>Items sold today</div>
            <div style={{ fontSize: 20, fontWeight: "bold" }}>
              {todayTotals.totalItems}
            </div>
          </div>
          <div
            style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}
          >
            <div style={{ fontSize: 12, color: "#666" }}>
              Total amount today
            </div>
            <div style={{ fontSize: 20, fontWeight: "bold" }}>
              ₵{(todayTotals.totalAmount || 0).toFixed(2)}
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <label>
          Timeframe:
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            style={{ marginLeft: 8 }}
          >
            {TIMEFRAMES.map((t) => (
              <option key={t} value={t}>
                {t[0].toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Cashier:
          <select
            value={cashier}
            onChange={(e) => setCashier(e.target.value)}
            style={{ marginLeft: 8 }}
          >
            {cashiers.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div style={{ maxWidth: 900 }}>
        <Bar
          data={chartData}
          options={{
            responsive: true,
            plugins: {
              legend: { position: "top" },
              title: { display: true, text: "Sales by Period" },
            },
          }}
        />
      </div>

      <h3 style={{ marginTop: 24 }}>Top Cashiers (Total Sales)</h3>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ width: 480 }}>
          <Bar
            data={{
              labels: totalsPerCashier.map((t) => t[0]),
              datasets: [
                {
                  label: "Total Sales",
                  data: totalsPerCashier.map((t) => t[1]),
                  backgroundColor: "rgba(255, 99, 132, 0.6)",
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: {
                legend: { display: false },
                title: { display: true, text: "Top Cashiers" },
              },
            }}
          />
        </div>

        <div>
          <strong>Recent analysis:</strong>
          <ul>
            <li>
              Showing totals by {timeframe} for {cashier}.
            </li>
            <li>
              Top cashier:{" "}
              {totalsPerCashier.length ? totalsPerCashier[0][0] : "—"}.
            </li>
            <li>
              Data source: server endpoint /reports/sales or fallback sample
              data.
            </li>
            <li>
              Approaches used: period aggregation, top-performer ranking, trend
              visualization.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
