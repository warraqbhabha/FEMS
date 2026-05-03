import React, { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import { ownerNavItems, managerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Label from "../components/ui/Label";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Select from "../components/ui/Select";
import Badge from "../components/ui/Badge";
import DataTable from "../components/ui/DataTable";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import {
  getSiteTasks,
  createTask,
  editTask,
  deleteTask,
} from "../api/taskService";
import { getEmployeesByLocation } from "../api/userService";
import { formatDate, toISODate } from "../lib/format";
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_CATEGORIES,
  STATUS_VARIANT,
  PRIORITY_VARIANT,
} from "../lib/taskConstants";

const LOCATIONS = ["Dera Haqbahu", "Khuh Khan Muhammad"];
const PRIORITIES = TASK_PRIORITIES;
const STATUSES = TASK_STATUSES;
const CATEGORIES = TASK_CATEGORIES;

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
  priority: "Medium",
  category: "General",
  assignedTo: "",
  location: "",
};

const TasksSitePage = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const isOwner = user?.role === "Owner";
  const navItems = isOwner ? ownerNavItems() : managerNavItems();

  const [filters, setFilters] = useState({
    location: isOwner ? "" : user?.assignedLocation || "",
    status: "",
    category: "",
    priority: "",
  });

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(emptyForm);
  const [submittingCreate, setSubmittingCreate] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editEmployees, setEditEmployees] = useState([]);
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [submittingDelete, setSubmittingDelete] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await getSiteTasks({
        location: filters.location || undefined,
        status: filters.status || undefined,
        category: filters.category || undefined,
        priority: filters.priority || undefined,
      });
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to load tasks.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // load employees for assignee dropdown — based on filter location, or both for Owner
  const fetchEmployees = async () => {
    try {
      const targetLocations =
        isOwner && !filters.location ? LOCATIONS : [filters.location || user?.assignedLocation];
      const lists = await Promise.all(
        targetLocations
          .filter(Boolean)
          .map((loc) => getEmployeesByLocation(loc).catch(() => []))
      );
      const merged = [];
      const seen = new Set();
      for (const list of lists) {
        for (const e of list || []) {
          const id = e.id || e._id;
          if (!id || seen.has(id)) continue;
          seen.add(id);
          merged.push(e);
        }
      }
      setEmployees(merged);
    } catch (err) {
      // not fatal — just leave empty
      setEmployees([]);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.location, filters.status, filters.category, filters.priority]);

  const employeeName = (id) => {
    if (!id) return "—";
    const found = employees.find((e) => String(e.id || e._id) === String(id));
    return found?.name || "—";
  };

  const openCreate = () => {
    setCreateForm({
      ...emptyForm,
      location: filters.location || (isOwner ? "" : user?.assignedLocation) || "",
    });
    setCreateOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.title.trim() || !createForm.assignedTo) {
      toast.error("Title and assignee are required.");
      return;
    }
    if (isOwner && !createForm.location) {
      toast.error("Please choose a site.");
      return;
    }
    setSubmittingCreate(true);
    try {
      const payload = {
        title: createForm.title.trim(),
        description: createForm.description.trim(),
        dueDate: createForm.dueDate || undefined,
        priority: createForm.priority,
        category: createForm.category,
        assignedTo: createForm.assignedTo,
        location: createForm.location || undefined,
      };
      await createTask(payload);
      toast.success("Task created.");
      setCreateOpen(false);
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to create task.";
      toast.error(msg);
    } finally {
      setSubmittingCreate(false);
    }
  };

  const openEdit = async (task) => {
    setEditing(task);
    setEditForm({
      title: task.title || "",
      description: task.description || "",
      dueDate: task.dueDate ? toISODate(task.dueDate) : "",
      priority: task.priority || "Medium",
      category: task.category || "General",
      assignedTo:
        task.assignedTo?.id || task.assignedTo?._id || task.assignedTo || "",
      location: task.location || "",
    });
    // Always fetch the assignee list for the task's own site so the assignee
    // can be resolved even when the page filter is on a different site.
    if (task.location) {
      try {
        const list = await getEmployeesByLocation(task.location);
        setEditEmployees(Array.isArray(list) ? list : []);
      } catch (err) {
        setEditEmployees([]);
      }
    } else {
      setEditEmployees([]);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSubmittingEdit(true);
    try {
      const taskId = editing.id || editing._id;
      const payload = {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        dueDate: editForm.dueDate || undefined,
        priority: editForm.priority,
        category: editForm.category,
        assignedTo: editForm.assignedTo || undefined,
      };
      await editTask(taskId, payload);
      toast.success("Task updated.");
      setEditing(null);
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to update task.";
      toast.error(msg);
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSubmittingDelete(true);
    try {
      const taskId = deleting.id || deleting._id;
      await deleteTask(taskId);
      toast.success("Task deleted.");
      setDeleting(null);
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to delete task.";
      toast.error(msg);
    } finally {
      setSubmittingDelete(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "title",
        header: "Title",
        render: (t) => (
          <div className="min-w-0">
            <p className="font-medium text-ink truncate">{t.title}</p>
            {t.description && (
              <p className="text-xs text-ink-muted truncate max-w-xs">
                {t.description}
              </p>
            )}
          </div>
        ),
      },
      {
        key: "assignee",
        header: "Assignee",
        render: (t) => {
          const id = t.assignedTo?.id || t.assignedTo?._id || t.assignedTo;
          const name = t.assignedTo?.name || employeeName(id);
          return <span className="text-ink">{name}</span>;
        },
      },
      {
        key: "status",
        header: "Status",
        render: (t) => (
          <Badge variant={STATUS_VARIANT[t.status] || "neutral"}>{t.status || "—"}</Badge>
        ),
      },
      {
        key: "priority",
        header: "Priority",
        render: (t) => (
          <Badge variant={PRIORITY_VARIANT[t.priority] || "neutral"}>
            {t.priority || "—"}
          </Badge>
        ),
      },
      {
        key: "category",
        header: "Category",
        render: (t) => <Badge variant="neutral">{t.category || "—"}</Badge>,
      },
      {
        key: "dueDate",
        header: "Due",
        render: (t) => (t.dueDate ? formatDate(t.dueDate) : "—"),
      },
      {
        key: "actions",
        header: "",
        align: "right",
        render: (t) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Icon name="edit" className="h-3.5 w-3.5" />}
              onClick={() => openEdit(t)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Icon name="trash" className="h-3.5 w-3.5" />}
              onClick={() => setDeleting(t)}
            >
              Delete
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [employees]
  );

  const renderTaskForm = (form, setForm, onSubmit, idPrefix, employeesList) => (
    <div className="space-y-4">
      <div>
        <Label htmlFor={`${idPrefix}-title`} required>
          Title
        </Label>
        <Input
          id={`${idPrefix}-title`}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-desc`}>Description</Label>
        <Textarea
          id={`${idPrefix}-desc`}
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {isOwner && idPrefix === "create" && (
          <div className="sm:col-span-2">
            <Label htmlFor="create-loc" required>Site</Label>
            <Select
              id="create-loc"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            >
              <option value="">Choose a site...</option>
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <Label htmlFor={`${idPrefix}-due`}>Due date</Label>
          <Input
            id={`${idPrefix}-due`}
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-priority`}>Priority</Label>
          <Select
            id={`${idPrefix}-priority`}
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-cat`}>Category</Label>
          <Select
            id={`${idPrefix}-cat`}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-assignee`} required>
            Assignee
          </Label>
          <Select
            id={`${idPrefix}-assignee`}
            value={form.assignedTo}
            onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            required
          >
            <option value="">Select an employee...</option>
            {(employeesList || employees).map((emp) => (
              <option key={emp.id || emp._id} value={emp.id || emp._id}>
                {emp.name} {emp.assignedLocation ? `· ${emp.assignedLocation}` : ""}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );

  return (
    <AppShell
      navItems={navItems}
      pageTitle="Tasks"
      pageActions={
        <Button
          variant="primary"
          onClick={openCreate}
          leftIcon={<Icon name="plus" className="h-4 w-4" />}
        >
          New task
        </Button>
      }
    >
      <PageHeader
        title="Site tasks"
        subtitle="Filter, edit, and manage tasks across the site."
      />

      <Card className="mb-5">
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <Label htmlFor="f-loc">Site</Label>
              <Select
                id="f-loc"
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                disabled={!isOwner}
              >
                {isOwner ? (
                  <>
                    <option value="">All sites</option>
                    {LOCATIONS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </>
                ) : (
                  <option value={user?.assignedLocation}>
                    {user?.assignedLocation || "Your site"}
                  </option>
                )}
              </Select>
            </div>
            <div>
              <Label htmlFor="f-status">Status</Label>
              <Select
                id="f-status"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="f-cat">Category</Label>
              <Select
                id="f-cat"
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="f-pri">Priority</Label>
              <Select
                id="f-pri"
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              >
                <option value="">All priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        rows={tasks}
        loading={loading}
        empty={{
          title: "No tasks",
          description: "Create one to get the team moving.",
        }}
        getRowKey={(t) => t.id || t._id}
      />

      {/* Create modal */}
      <Modal
        open={createOpen}
        onClose={() => !submittingCreate && setCreateOpen(false)}
        title="New task"
        description="Assign a task to an employee at the site."
        size="xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
              disabled={submittingCreate}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="task-create-form"
              variant="primary"
              loading={submittingCreate}
            >
              Create
            </Button>
          </>
        }
      >
        <form id="task-create-form" onSubmit={handleCreate}>
          {renderTaskForm(createForm, setCreateForm, handleCreate, "create")}
        </form>
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editing}
        onClose={() => !submittingEdit && setEditing(null)}
        title="Edit task"
        size="xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(null)}
              disabled={submittingEdit}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="task-edit-form"
              variant="primary"
              loading={submittingEdit}
            >
              Save changes
            </Button>
          </>
        }
      >
        <form id="task-edit-form" onSubmit={handleEdit}>
          {renderTaskForm(editForm, setEditForm, handleEdit, "edit", editEmployees)}
        </form>
      </Modal>

      {/* Delete confirm modal */}
      <Modal
        open={!!deleting}
        onClose={() => !submittingDelete && setDeleting(null)}
        title="Delete task?"
        description="This cannot be undone."
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleting(null)}
              disabled={submittingDelete}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={submittingDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink">
          You are about to delete{" "}
          <span className="font-semibold">{deleting?.title || "this task"}</span>.
        </p>
      </Modal>
    </AppShell>
  );
};

export default TasksSitePage;
