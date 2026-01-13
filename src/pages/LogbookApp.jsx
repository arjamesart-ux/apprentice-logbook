import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import Card from "../components/Card.jsx";
import TextField from "../components/TextField.jsx";
import Button from "../components/Button.jsx";
import SegmentedControl from "../components/SegmentedControl.jsx";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { db } from "../firebase.js";

function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function clampHours(v) {
  const n = Number(v);
  if (Number.isNaN(n)) return null;
  if (n < 0) return 0;
  if (n > 12) return 12;
  return n;
}

export default function LogbookApp() {
  const { user, logout } = useAuth();

  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  const [date, setDate] = useState(todayISO());
  const [task, setTask] = useState("");
  const [hours, setHours] = useState("");
  const [category, setCategory] = useState("Office");

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formTouched, setFormTouched] = useState(false);
  const [actionError, setActionError] = useState("");

  const entriesRef = useMemo(() => collection(db, "users", user.uid, "entries"), [user.uid]);

  useEffect(() => {
    const q = query(entriesRef, orderBy("date", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setEntries(items);
        setLoadingEntries(false);
      },
      () => setLoadingEntries(false)
    );
    return () => unsub();
  }, [entriesRef]);

  const totalHours = useMemo(() => {
    return entries.reduce((sum, e) => sum + (Number(e.hours) || 0), 0);
  }, [entries]);

  const errors = useMemo(() => {
    const e = {};
    if (!date) e.date = "Date is required.";
    if (!task.trim()) e.task = "Task description is required.";
    else if (task.trim().length < 10) e.task = "Minimum 10 characters.";
    const h = Number(hours);
    if (hours === "") e.hours = "Hours is required.";
    else if (Number.isNaN(h)) e.hours = "Must be a number.";
    else if (h < 0 || h > 12) e.hours = "Hours must be 0–12.";
    if (!category) e.category = "Category is required.";
    return e;
  }, [date, task, hours, category]);

  const canSave = Object.keys(errors).length === 0 && !saving;

  function resetForm() {
    setDate(todayISO());
    setTask("");
    setHours("");
    setCategory("Office");
    setEditingId(null);
    setFormTouched(false);
    setActionError("");
  }

  function startEdit(entry) {
    setEditingId(entry.id);
    setDate(entry.date || todayISO());
    setTask(entry.task || "");
    setHours(entry.hours === 0 ? "0" : String(entry.hours ?? ""));
    setCategory(entry.category || "Office");
    setFormTouched(false);
    setActionError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSave(e) {
    e.preventDefault();
    setActionError("");
    setFormTouched(true);
    if (!canSave) return;

    setSaving(true);
    try {
      const payload = {
        date,
        task: task.trim(),
        hours: clampHours(hours),
        category,
        ...(editingId ? { updatedAt: serverTimestamp() } : { createdAt: serverTimestamp() })
      };

      if (editingId) await updateDoc(doc(entriesRef, editingId), payload);
      else await addDoc(entriesRef, payload);

      resetForm();
    } catch {
      setActionError("Could not save entry. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setActionError("");
    setDeletingId(id);
    try {
      await deleteDoc(doc(entriesRef, id));
    } catch {
      setActionError("Could not delete entry. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="topbar">
          <div className="brand">
            <div className="brandMark" />
            <div>
              <div className="brandName">Apprentice Logbook</div>
              <div className="brandSub">Logged in as: {user.email}</div>
            </div>
          </div>
          <div className="topbarActions">
            <Button variant="secondary" onClick={logout}>Logout</Button>
          </div>
        </div>

        <div className="grid2">
          <div className="col">
            <Card
              title={editingId ? "Edit entry" : "New entry"}
              subtitle="Keep it simple. One entry per day (or as needed)."
              right={editingId ? <button type="button" className="linkBtn" onClick={resetForm}>Cancel edit</button> : null}
            >
              <form className="form" onSubmit={handleSave}>
                <TextField
                  label="Date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  onBlur={() => setFormTouched(true)}
                  error={formTouched ? errors.date : ""}
                />

                <TextField
                  label="Task Description"
                  textarea
                  rows={5}
                  placeholder="Describe what you worked on…"
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  onBlur={() => setFormTouched(true)}
                  error={formTouched ? errors.task : ""}
                />

                <div className="row2">
                  <TextField
                    label="Hours (0–12)"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="12"
                    step="0.5"
                    placeholder="e.g., 3.5"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    onBlur={() => setFormTouched(true)}
                    error={formTouched ? errors.hours : ""}
                  />
                  <div className="field">
                    <label className="label">Category</label>
                    <SegmentedControl value={category} onChange={setCategory} />
                    <div className="fieldMeta">
                      {formTouched && errors.category ? (
                        <div className="error">{errors.category}</div>
                      ) : (
                        <div className="hint">Office / Site / Design</div>
                      )}
                    </div>
                  </div>
                </div>

                {actionError && <div className="bannerError">{actionError}</div>}

                <div className="actions">
                  <Button type="submit" loading={saving} disabled={!canSave}>
                    {editingId ? "Save changes" : "Save entry"}
                  </Button>
                  <div className="smallNote">Tip: keep tasks specific (min 10 characters).</div>
                </div>
              </form>
            </Card>
          </div>

          <div className="col">
            <Card title="Totals" subtitle="All-time">
              <div className="totals">
                <div className="totalsBig">{totalHours.toFixed(1)}</div>
                <div className="totalsLabel">Total hours</div>
              </div>
            </Card>

            <div style={{ height: 14 }} />

            <Card title="Entries" subtitle={loadingEntries ? "Loading…" : `${entries.length} total`}>
              {loadingEntries ? (
                <div className="skeletonList">
                  <div className="skeletonRow" />
                  <div className="skeletonRow" />
                  <div className="skeletonRow" />
                </div>
              ) : entries.length === 0 ? (
                <div className="empty">No entries yet. Add your first log on the left.</div>
              ) : (
                <div className="entryList">
                  {entries.map((e) => (
                    <div key={e.id} className="entryRow">
                      <div className="entryMain">
                        <div className="entryTop">
                          <div className="entryDate">{e.date}</div>
                          <div className="chip">{e.category}</div>
                        </div>
                        <div className="entryTask">{e.task}</div>
                      </div>

                      <div className="entrySide">
                        <div className="entryHours">{Number(e.hours || 0).toFixed(1)}h</div>
                        <div className="entryBtns">
                          <button type="button" className="miniBtn" onClick={() => startEdit(e)}>Edit</button>
                          <button
                            type="button"
                            className="miniBtn danger"
                            disabled={deletingId === e.id}
                            onClick={() => handleDelete(e.id)}
                          >
                            {deletingId === e.id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>

        <footer className="footer">
          <span className="footerText">Built for fast testing. Improve later.</span>
        </footer>
      </div>
    </div>
  );
}
