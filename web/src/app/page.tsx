"use client";

import { useEffect, useMemo, useState } from "react";

type AwardRow = {
  megaImportance: string; // e.g., ??, ?
  category: string; // e.g., MEGA, HIGH
  awardType: string;
  organizationName: string;
  keyPerson: string;
  role: string;
  careHomeName: string;
  status: string;
  lastCheckedAt?: string; // ISO string
};

type SortState = {
  key: keyof AwardRow;
  direction: "asc" | "desc";
};

const STORAGE_KEY = "care-dashboard-awards-v1";

const seedRows: AwardRow[] = [
  {
    megaImportance: "??",
    category: "MEGA",
    awardType: "Carer of the Year Finalist - Sponsored",
    organizationName: "Nicholas James Care Homes",
    keyPerson: "Adi Hoffmann",
    role: "Carer",
    careHomeName: "Whitstable Nursing Home",
    status: "MEGA_SPONSOR",
  },
  {
    megaImportance: "??",
    category: "MEGA",
    awardType: "Carer of the Year Finalist - Sponsored",
    organizationName: "Gold Care Homes",
    keyPerson: "Ellie Evans",
    role: "Carer",
    careHomeName: "Peverel Green Care Home",
    status: "MEGA_SPONSOR",
  },
  {
    megaImportance: "??",
    category: "MEGA",
    awardType: "Carer of the Year Finalist - Sponsored",
    organizationName: "Sanctuary Care",
    keyPerson: "Ellie Meredith",
    role: "Carer",
    careHomeName: "The Beeches Residential Care Home",
    status: "MEGA_SPONSOR",
  },
  {
    megaImportance: "?",
    category: "HIGH",
    awardType: "Carer of the Year Finalist",
    organizationName: "AgeCare Care Homes",
    keyPerson: "Eliana Correa",
    role: "Carer",
    careHomeName: "Waterbeac",
    status: "",
  },
];

function keyForRow(row: AwardRow) {
  return [row.organizationName, row.careHomeName, row.awardType]
    .join("::")
    .toLowerCase();
}

function useLocalRows() {
  const [rows, setRows] = useState<AwardRow[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setRows(JSON.parse(raw));
      } else {
        setRows(seedRows);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedRows));
      }
    } catch {
      setRows(seedRows);
    }
  }, []);

  const save = (next: AwardRow[]) => {
    setRows(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const upsert = (input: AwardRow) => {
    const map = new Map(rows.map((r) => [keyForRow(r), r]));
    map.set(keyForRow(input), { ...map.get(keyForRow(input)), ...input });
    save(Array.from(map.values()));
  };

  const removeByKey = (k: string) => {
    save(rows.filter((r) => keyForRow(r) !== k));
  };

  const clearAll = () => save([]);

  return { rows, setRows: save, upsert, removeByKey, clearAll };
}

function companiesHouseUrl(name: string) {
  const q = encodeURIComponent(name);
  return `https://find-and-update.company-information.service.gov.uk/search?q=${q}`;
}

function cqcUrl(name: string) {
  const q = encodeURIComponent(name);
  return `https://www.cqc.org.uk/search/services?query=${q}`;
}

function googleSerpUrl(name: string) {
  const q = encodeURIComponent(`${name} financials news`);
  return `https://www.google.com/search?q=${q}`;
}

function IconCompaniesHouse() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        d="M3 5h18v14H3z"
        className="fill-sky-700"
      />
      <path d="M6 8h12v2H6zM6 12h12v2H6zM6 16h8v2H6z" className="fill-white" />
    </svg>
  );
}

function IconCQC() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <circle cx="12" cy="12" r="10" className="fill-fuchsia-700" />
      <circle cx="12" cy="12" r="5" className="fill-white" />
    </svg>
  );
}

function IconGoogle() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path d="M21.35 11.1H12v2.9h5.35A6.35 6.35 0 1 1 12 5.65a6.2 6.2 0 0 1 4.37 1.7l2-2A9.5 9.5 0 1 0 21.5 12c0-.3-.1-.6-.15-.9Z" className="fill-blue-600" />
      <path d="M3.53 7.16l2.38 1.74A6.35 6.35 0 0 1 12 5.65V2.2A9.5 9.5 0 0 0 3.53 7.16Z" className="fill-red-500" />
      <path d="M12 21.8a9.48 9.48 0 0 0 6.3-2.37l-2.1-2a6.25 6.25 0 0 1-4.2 1.62 6.35 6.35 0 0 1-5.66-3.63l-2.38 1.8A9.5 9.5 0 0 0 12 21.8Z" className="fill-green-600" />
      <path d="M21.8 12a9.66 9.66 0 0 0-.3-2.5H12v3h5.35c-.25 1.5-1.1 2.8-2.35 3.7l2.1 2A9.52 9.52 0 0 0 21.8 12Z" className="fill-yellow-500" />
    </svg>
  );
}

function ToolbarButton({
  onClick,
  children,
  title,
}: {
  onClick?: () => void;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 active:bg-zinc-100"
    >
      {children}
    </button>
  );
}

export default function Home() {
  const { rows, setRows, upsert, removeByKey, clearAll } = useLocalRows();
  const [sort, setSort] = useState<SortState>({ key: "megaImportance", direction: "asc" });
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [query, setQuery] = useState<string>("");

  const visibleRows = useMemo(() => {
    let result = [...rows];
    if (filterStatus) {
      result = result.filter((r) => (r.status || "").toLowerCase() === filterStatus.toLowerCase());
    }
    if (query) {
      const q = query.toLowerCase();
      result = result.filter((r) =>
        [
          r.megaImportance,
          r.category,
          r.awardType,
          r.organizationName,
          r.keyPerson,
          r.role,
          r.careHomeName,
          r.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    result.sort((a, b) => {
      const av = (a[sort.key] ?? "") as string;
      const bv = (b[sort.key] ?? "") as string;
      return sort.direction === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return result;
  }, [rows, filterStatus, query, sort]);

  function handleCsvImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      const header = lines.shift();
      if (!header) return;
      const cols = header.split(",").map((s) => s.trim().toLowerCase());
      const index = (name: string) => cols.indexOf(name.toLowerCase());
      const next = new Map(rows.map((r) => [keyForRow(r), r]));
      for (const line of lines) {
        const parts = parseCsvLine(line);
        const row: AwardRow = {
          megaImportance: parts[index("MEGA_IMPORTANCE")] ?? parts[index("mega_importance")] ?? "",
          category: parts[index("CATEGORY")] ?? parts[index("category")] ?? "",
          awardType: parts[index("AWARD_TYPE")] ?? parts[index("award_type")] ?? "",
          organizationName: parts[index("ORGANIZATION_NAME")] ?? parts[index("organization_name")] ?? "",
          keyPerson: parts[index("KEY_PERSON")] ?? parts[index("key_person")] ?? "",
          role: parts[index("ROLE")] ?? parts[index("role")] ?? "",
          careHomeName: parts[index("CARE_HOME_NAME")] ?? parts[index("care_home_name")] ?? "",
          status: parts[index("STATUS")] ?? parts[index("status")] ?? "",
        } as AwardRow;
        next.set(keyForRow(row), { ...next.get(keyForRow(row)), ...row });
      }
      setRows(Array.from(next.values()));
    };
    reader.readAsText(file);
  }

  function parseCsvLine(line: string): string[] {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map((s) => s.trim());
  }

  function exportCsv() {
    const header = [
      "MEGA_IMPORTANCE",
      "CATEGORY",
      "AWARD_TYPE",
      "ORGANIZATION_NAME",
      "KEY_PERSON",
      "ROLE",
      "CARE_HOME_NAME",
      "STATUS",
      "LAST_CHECKED_AT",
    ];
    const lines = [header.join(",")].concat(
      rows.map((r) =>
        [
          r.megaImportance,
          r.category,
          r.awardType,
          r.organizationName,
          r.keyPerson,
          r.role,
          r.careHomeName,
          r.status,
          r.lastCheckedAt || "",
        ]
          .map((v) =>
            /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v)
          )
          .join(",")
      )
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "care_dashboard_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleQuickAdd() {
    upsert({
      megaImportance: "??",
      category: "MEDIUM",
      awardType: "",
      organizationName: "",
      keyPerson: "",
      role: "",
      careHomeName: "",
      status: "",
    });
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold">UK Care Sector Monitor</h1>
          <div className="flex items-center gap-2">
            <ToolbarButton title="Add empty row" onClick={handleQuickAdd}>
              <span className="text-lg">?</span>
              <span>Add</span>
            </ToolbarButton>
            <ToolbarButton title="Export CSV" onClick={exportCsv}>
              <span className="text-lg">??</span>
              <span>Export</span>
            </ToolbarButton>
            <label className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer">
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCsvImport(f);
                  e.currentTarget.value = "";
                }}
              />
              <span className="text-lg">??</span>
              <span>Import CSV</span>
            </label>
            <ToolbarButton title="Clear all" onClick={clearAll}>
              <span className="text-lg">???</span>
              <span>Clear</span>
            </ToolbarButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            placeholder="Search?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full max-w-sm rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="MEGA_SPONSOR">MEGA_SPONSOR</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="CLOSING">CLOSING</option>
            <option value="NEW">NEW</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-100 text-zinc-700">
              <tr>
                {[
                  ["megaImportance", "??"],
                  ["category", "CATEGORY"],
                  ["awardType", "AWARD_TYPE"],
                  ["organizationName", "ORGANIZATION_NAME"],
                  ["keyPerson", "KEY_PERSON"],
                  ["role", "ROLE"],
                  ["careHomeName", "CARE_HOME_NAME"],
                  ["status", "STATUS"],
                  ["lastCheckedAt", "LAST_CHECKED"],
                  ["actions", "ACTIONS"],
                ].map(([k, label]) => (
                  <th key={String(k)} className="whitespace-nowrap px-3 py-2">
                    <button
                      className="flex items-center gap-1 font-semibold"
                      onClick={() => {
                        if (k === "actions") return;
                        const key = k as keyof AwardRow;
                        setSort((s) => ({
                          key,
                          direction: s.key === key && s.direction === "asc" ? "desc" : "asc",
                        }));
                      }}
                    >
                      <span>{label}</span>
                      {sort.key === (k as keyof AwardRow) && (
                        <span className="text-xs">{sort.direction === "asc" ? "?" : "?"}</span>
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const k = keyForRow(row);
                return (
                  <tr key={k} className="border-t">
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.megaImportance}
                        onChange={(e) => upsert({ ...row, megaImportance: e.target.value })}
                        className="w-14 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.category}
                        onChange={(e) => upsert({ ...row, category: e.target.value })}
                        className="w-32 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.awardType}
                        onChange={(e) => upsert({ ...row, awardType: e.target.value })}
                        className="w-64 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.organizationName}
                        onChange={(e) => upsert({ ...row, organizationName: e.target.value })}
                        className="w-64 rounded border border-zinc-300 px-2 py-1"
                      />
                      <div className="mt-2 flex items-center gap-2 text-zinc-600">
                        <a
                          href={companiesHouseUrl(row.organizationName)}
                          target="_blank"
                          rel="noreferrer"
                          title="Companies House"
                          className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-50"
                        >
                          <IconCompaniesHouse />
                          <span className="sr-only">Companies House</span>
                        </a>
                        <a
                          href={cqcUrl(row.organizationName)}
                          target="_blank"
                          rel="noreferrer"
                          title="CQC Search"
                          className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-50"
                        >
                          <IconCQC />
                          <span className="sr-only">CQC</span>
                        </a>
                        <a
                          href={googleSerpUrl(row.organizationName)}
                          target="_blank"
                          rel="noreferrer"
                          title="Google Search"
                          className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-50"
                        >
                          <IconGoogle />
                          <span className="sr-only">Google</span>
                        </a>
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.keyPerson}
                        onChange={(e) => upsert({ ...row, keyPerson: e.target.value })}
                        className="w-56 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.role}
                        onChange={(e) => upsert({ ...row, role: e.target.value })}
                        className="w-40 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.careHomeName}
                        onChange={(e) => upsert({ ...row, careHomeName: e.target.value })}
                        className="w-64 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <input
                        value={row.status}
                        onChange={(e) => upsert({ ...row, status: e.target.value })}
                        className="w-44 rounded border border-zinc-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2 align-top text-xs text-zinc-500">
                      {row.lastCheckedAt ? new Date(row.lastCheckedAt).toLocaleString() : "?"}
                      <div className="mt-1">
                        <button
                          className="rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-50"
                          onClick={() => upsert({ ...row, lastCheckedAt: new Date().toISOString() })}
                        >
                          Mark Checked
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top">
                      <button
                        className="rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50"
                        onClick={() => removeByKey(k)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-3 py-10 text-center text-zinc-500">
                    No rows. Use Add or Import CSV.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 text-xs text-zinc-500">
          CSV headers expected: MEGA_IMPORTANCE, CATEGORY, AWARD_TYPE, ORGANIZATION_NAME, KEY_PERSON, ROLE, CARE_HOME_NAME, STATUS
        </div>
      </main>
    </div>
  );
}
