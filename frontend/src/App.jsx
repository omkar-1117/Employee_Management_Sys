import { useEffect, useState } from "react";
import axios from "axios";

const initialEmployeeForm = {
  name: "",
  role: "",
  salary: "",
  department: "",
};

const initialAuthForm = {
  email: "",
  password: "",
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(initialEmployeeForm);
  const [authForm, setAuthForm] = useState(initialAuthForm);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDeleteId, setActiveDeleteId] = useState(null);
  const [error, setError] = useState("");

  const totalPayroll = employees.reduce(
    (sum, employee) => sum + Number(employee.salary || 0),
    0
  );

  const uniqueDepartments = new Set(
    employees
      .map((employee) => employee.department?.trim())
      .filter(Boolean)
  ).size;

  const topRoles = employees.reduce((roles, employee) => {
    const role = employee.role?.trim() || "Unassigned";
    roles[role] = (roles[role] || 0) + 1;
    return roles;
  }, {});

  const leadRole =
    Object.entries(topRoles).sort((a, b) => b[1] - a[1])[0]?.[0] || "No roles yet";

  const fetchEmployees = async (authToken = token) => {
    if (!authToken) {
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      const res = await axios.get("http://localhost:5000/api/employees", {
        headers: { Authorization: authToken },
      });
      setEmployees(res.data);
    } catch (fetchError) {
      setError(
        fetchError.response?.data?.message || "Unable to load employees right now."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchEmployees(token);
    }
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAuthChange = (e) => {
    setAuthForm({ ...authForm, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        authForm
      );
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
    } catch (loginError) {
      setError(
        loginError.response?.data?.message || "Login failed. Check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setEmployees([]);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      await axios.post("http://localhost:5000/api/employees", form, {
        headers: { Authorization: token },
      });
      setForm(initialEmployeeForm);
      await fetchEmployees();
    } catch (submitError) {
      setError(
        submitError.response?.data?.message || "Could not add the employee."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteEmployee = async (id) => {
    try {
      setActiveDeleteId(id);
      setError("");
      await axios.delete(`http://localhost:5000/api/employees/${id}`, {
        headers: { Authorization: token },
      });
      await fetchEmployees();
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message || "Could not delete the employee."
      );
    } finally {
      setActiveDeleteId(null);
    }
  };

  if (!token) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.18),_transparent_28%),linear-gradient(135deg,_#0f172a_0%,_#111827_45%,_#1f2937_100%)] px-4 py-10 text-slate-50 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-40" />

        <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
          <section className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-xl">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                Smart employee operations hub
              </div>

              <div className="space-y-5">
                <p className="max-w-xl text-sm uppercase tracking-[0.35em] text-cyan-200/80">
                  Employee Management System
                </p>
                <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Modern HR control with a cleaner, faster visual experience.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                  Your project logic stays the same. This layer focuses on polished
                  styling, animated feedback, and a more premium dashboard feel.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Fast login flow", value: "Secure access" },
                  { label: "Animated actions", value: "Smooth clicks" },
                  { label: "Live records", value: "Team overview" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="glass-panel animate-float rounded-3xl p-5"
                  >
                    <p className="text-sm text-slate-300">{item.label}</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="glass-panel animate-rise rounded-[2rem] p-6 shadow-2xl shadow-cyan-950/30 sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/70">
                      Welcome back
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">
                      Sign in to continue
                    </h2>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-slate-200">
                    Secure Login
                  </div>
                </div>

                <form className="space-y-4" onSubmit={handleLogin}>
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-200">
                      Email
                    </span>
                    <input
                      className="input-shell"
                      name="email"
                      type="email"
                      placeholder="admin@company.com"
                      value={authForm.email}
                      onChange={handleAuthChange}
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-200">
                      Password
                    </span>
                    <input
                      className="input-shell"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={authForm.password}
                      onChange={handleAuthChange}
                      required
                    />
                  </label>

                  {error ? (
                    <div className="rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                      {error}
                    </div>
                  ) : null}

                  <button
                    className="action-primary w-full"
                    disabled={isSubmitting}
                    type="submit"
                  >
                    {isSubmitting ? "Signing in..." : "Login"}
                  </button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.12),_transparent_30%),linear-gradient(180deg,_#f8fafc_0%,_#eef4ff_45%,_#f8fafc_100%)] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="glass-card animate-rise mb-6 overflow-hidden rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-800 ring-1 ring-cyan-500/20">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" />
                Admin workspace
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">
                  Dashboard overview
                </p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                  Employee Management System
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                  Manage employee records with a cleaner UI, richer visual hierarchy,
                  and refined interactions while keeping the same working app flow.
                </p>
              </div>
            </div>

            <button className="action-secondary" onClick={logout} type="button">
              Logout
            </button>
          </div>
        </header>

        <section className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total employees",
              value: employees.length,
              accent: "from-cyan-500 to-sky-500",
            },
            {
              label: "Departments",
              value: uniqueDepartments,
              accent: "from-amber-500 to-orange-500",
            },
            {
              label: "Monthly payroll",
              value: currencyFormatter.format(totalPayroll),
              accent: "from-emerald-500 to-teal-500",
            },
            {
              label: "Top role",
              value: leadRole,
              accent: "from-fuchsia-500 to-pink-500",
            },
          ].map((stat, index) => (
            <article
              key={stat.label}
              className="glass-card rounded-[1.75rem] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-300/40"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <div
                className={`mb-5 h-1.5 w-24 rounded-full bg-gradient-to-r ${stat.accent}`}
              />
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                {stat.value}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="glass-card rounded-[2rem] p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-slate-500">
                  Add employee
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                  Create a new team profile
                </h2>
              </div>
              <div className="hidden rounded-2xl bg-slate-950 px-3 py-2 text-xs font-medium text-white sm:block">
                Live sync
              </div>
            </div>

            <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">
                  Full name
                </span>
                <input
                  className="input-light"
                  name="name"
                  placeholder="Aarav Sharma"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">
                  Role
                </span>
                <input
                  className="input-light"
                  name="role"
                  placeholder="Frontend Developer"
                  value={form.role}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">
                  Salary
                </span>
                <input
                  className="input-light"
                  name="salary"
                  placeholder="65000"
                  type="number"
                  value={form.salary}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">
                  Department
                </span>
                <input
                  className="input-light"
                  name="department"
                  placeholder="Engineering"
                  value={form.department}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="sm:col-span-2">
                <button
                  className="action-primary w-full sm:w-auto"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? "Saving employee..." : "Add Employee"}
                </button>
              </div>
            </form>

            {error ? (
              <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}
          </div>

          <div className="glass-card rounded-[2rem] p-6 sm:p-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-slate-500">
                  Team directory
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                  Employee records
                </h2>
              </div>
              <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200">
                {isLoading
                  ? "Refreshing data..."
                  : `${employees.length} active record${employees.length === 1 ? "" : "s"}`}
              </div>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                <div className="grid gap-4">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="animate-pulse rounded-[1.75rem] border border-slate-200/80 bg-white/70 p-5"
                    >
                      <div className="h-4 w-24 rounded bg-slate-200" />
                      <div className="mt-4 h-8 w-40 rounded bg-slate-200" />
                      <div className="mt-5 grid gap-2 sm:grid-cols-3">
                        <div className="h-12 rounded-2xl bg-slate-100" />
                        <div className="h-12 rounded-2xl bg-slate-100" />
                        <div className="h-12 rounded-2xl bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {!isLoading && employees.length === 0 ? (
                <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-lg font-semibold text-slate-800">
                    No employee records yet
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Add your first employee to populate this dashboard.
                  </p>
                </div>
              ) : null}

              {!isLoading &&
                employees.map((emp, index) => (
                  <article
                    key={emp._id}
                    className="group rounded-[1.75rem] border border-white/60 bg-white/80 p-5 shadow-[0_20px_45px_-24px_rgba(15,23,42,0.28)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-[0_24px_60px_-28px_rgba(8,145,178,0.35)]"
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                            Employee profile
                          </p>
                          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                            {emp.name}
                          </h3>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                              Role
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-800">
                              {emp.role}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                              Department
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-800">
                              {emp.department}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                              Salary
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-800">
                              {currencyFormatter.format(Number(emp.salary || 0))}
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        className="action-danger"
                        onClick={() => deleteEmployee(emp._id)}
                        type="button"
                      >
                        {activeDeleteId === emp._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
