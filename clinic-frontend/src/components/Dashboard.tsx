import {
    Bell,
    Eye,
    LogOut,
    Plus,
    Search,
    User,
    UserCheck,
    UserPlus,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { appointmentsAPI, authAPI, doctorsAPI, queueAPI } from "../lib/api";
import { Appointment, Doctor, QueueEntry } from "../types";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("queue");
  const [loading, setLoading] = useState(false);

  // State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [queueEntries, setQueueEntries] = useState<QueueEntry[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Modals
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showDoctorDetailsModal, setShowDoctorDetailsModal] = useState(false);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // Forms
  const [newPatient, setNewPatient] = useState({
    patientName: "",
    priority: "normal",
  });

  const [newAppointment, setNewAppointment] = useState({
    patientName: "",
    doctorId: "",
    appointmentDate: new Date().toISOString().split("T")[0],
    appointmentTime: "",
    notes: "",
  });

  const [newStaff, setNewStaff] = useState({
    username: "",
    email: "",
    password: ""
  });

  // Filters and search
  const [queueFilter, setQueueFilter] = useState("All");
  const [appointmentFilter, setAppointmentFilter] = useState("All");
  const [queueSearchTerm, setQueueSearchTerm] = useState("");
  const [appointmentSearchTerm, setAppointmentSearchTerm] = useState("");

  // Load data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadDoctors(), loadQueue(), loadAppointments()]);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadDoctors = async () => {
    try {
      const response = await doctorsAPI.getAll();
      setDoctors(response.data);
    } catch (error) {
      console.error("Failed to load doctors:", error);
    }
  };

  const loadQueue = async () => {
    try {
      const response = await queueAPI.getActive();
      setQueueEntries(response.data);
    } catch (error) {
      console.error("Failed to load queue:", error);
    }
  };

  const loadAppointments = async () => {
    try {
      const response = await appointmentsAPI.getAll();
      setAppointments(response.data);
    } catch (error) {
      console.error("Failed to load appointments:", error);
    }
  };

  // Queue Management
  const addToQueue = async () => {
    if (!newPatient.patientName.trim()) return;

    try {
      await queueAPI.addToQueue({
        patientName: newPatient.patientName,
        priority: newPatient.priority,
      });

      setNewPatient({ patientName: "", priority: "normal" });
      setShowNewPatientModal(false);
      await loadQueue();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to add patient to queue");
    }
  };

  const updateQueueStatus = async (queueId: number, status: string) => {
    try {
      await queueAPI.updateStatus(queueId, status);
      await loadQueue();
    } catch (error) {
      console.error("Failed to update queue status:", error);
    }
  };

  const removeFromQueue = async (queueId: number) => {
    try {
      await queueAPI.remove(queueId);
      await loadQueue();
    } catch (error) {
      console.error("Failed to remove from queue:", error);
    }
  };

  // Appointment Management
  const scheduleAppointment = async () => {
    if (
      !newAppointment.patientName ||
      !newAppointment.doctorId ||
      !newAppointment.appointmentTime
    ) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      await appointmentsAPI.create({
        patientName: newAppointment.patientName,
        doctorId: parseInt(newAppointment.doctorId),
        appointmentDate: newAppointment.appointmentDate,
        appointmentTime: newAppointment.appointmentTime,
        notes: newAppointment.notes,
      });

      setNewAppointment({
        patientName: "",
        doctorId: "",
        appointmentDate: new Date().toISOString().split("T")[0],
        appointmentTime: "",
        notes: "",
      });

      setShowAppointmentModal(false);
      await loadAppointments();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to schedule appointment");
    }
  };

  const updateQueuePriority = async (queueId: number, priority: string) => {
    try {
      await queueAPI.updatePriority(queueId, priority);
      await loadQueue();
    } catch (error) {
      console.error("Failed to update queue priority:", error);
    }
  };

  const updateAppointmentStatus = async (
    appointmentId: number,
    status: string
  ) => {
    try {
      await appointmentsAPI.updateStatus(appointmentId, status);
      await loadAppointments();
    } catch (error) {
      console.error("Failed to update appointment status:", error);
    }
  };

  // Doctor details
  const viewDoctorDetails = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setShowDoctorDetailsModal(true);
  };

  // Staff Management
  const addStaffMember = async () => {
    if (!newStaff.username || !newStaff.email || !newStaff.password) {
      alert("Please fill in all fields");
      return;
    }

    try {
      await authAPI.register(newStaff);
      setNewStaff({ username: "", email: "", password: "" });
      setShowAddStaffModal(false);
      alert("Staff member added successfully!");
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to add staff member");
    }
  };

  // Filter functions
  const filteredQueueEntries = queueEntries.filter((entry) => {
    const matchesFilter =
      queueFilter === "All" ||
      (queueFilter === "Waiting" && entry.status === "waiting") ||
      (queueFilter === "With Doctor" && entry.status === "with_doctor") ||
      (queueFilter === "Urgent" && entry.priority === "urgent");

    const matchesSearch =
      queueSearchTerm === "" ||
      entry.patient.name.toLowerCase().includes(queueSearchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const filteredAppointments = appointments.filter((appointment) => {
    const today = new Date().toISOString().split("T")[0];
    const appointmentDate = appointment.appointmentDate;

    const matchesFilter =
      appointmentFilter === "All" ||
      (appointmentFilter === "Today" && appointmentDate === today) ||
      (appointmentFilter === "Booked" && appointment.status === "booked") ||
      (appointmentFilter === "Completed" && appointment.status === "completed");

    const matchesSearch =
      appointmentSearchTerm === "" ||
      appointment.patient.name
        .toLowerCase()
        .includes(appointmentSearchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case "waiting":
        return "bg-yellow-500";
      case "with_doctor":
        return "bg-blue-500";
      case "completed":
        return "bg-green-500";
      case "available":
        return "bg-green-500";
      case "busy":
        return "bg-yellow-500";
      case "off_duty":
        return "bg-red-500";
      case "booked":
        return "bg-blue-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const formatTime = (timeString: string) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateTimeString: string) => {
    return new Date(dateTimeString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-purple-600 rounded flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold">Clinic Front Desk</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-400">
            Welcome, {user?.username}
          </span>
          <Bell className="w-5 h-5 text-gray-400 cursor-pointer" />
          <button
            onClick={logout}
            className="flex items-center space-x-2 text-gray-400 hover:text-white"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Log out</span>
          </button>
        </div>
      </header>

      {/* Navigation */}
      <div className="bg-gray-800 border-b border-gray-700">
        <nav className="flex space-x-8 px-6">
          <button
            onClick={() => setActiveTab("queue")}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === "queue"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-gray-400 hover:text-gray-300"
            }`}
          >
            Queue Management
          </button>
          <button
            onClick={() => setActiveTab("appointments")}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === "appointments"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-gray-400 hover:text-gray-300"
            }`}
          >
            Appointment Management
          </button>
        </nav>
      </div>

      <div className="p-6">
        {/* Queue Management Tab */}
        {activeTab === "queue" && (
          <div className="space-y-6">
            {/* Queue Section */}
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Queue Management</h2>
                <div className="flex items-center space-x-4">
                  <select
                    value={queueFilter}
                    onChange={(e) => setQueueFilter(e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm"
                  >
                    <option value="All">All</option>
                    <option value="Waiting">Waiting</option>
                    <option value="With Doctor">With Doctor</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search patients"
                      className="bg-gray-700 border border-gray-600 rounded pl-10 pr-4 py-2 text-sm w-64"
                      value={queueSearchTerm}
                      onChange={(e) => setQueueSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {filteredQueueEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                        {entry.queueNumber}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium">{entry.patient.name}</h3>
                          {entry.priority === "urgent" && (
                            <span className="text-red-500 text-xs">⚠</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-400">
                          {entry.status === "waiting"
                            ? "⏳ Waiting"
                            : "👨‍⚕️ With Doctor"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm">
                          Arrival: {formatDateTime(entry.arrivalTime)}
                        </p>
                        <p className="text-sm text-gray-400">
                          Est. Wait: {entry.estimatedWaitTime} min
                        </p>
                      </div>

                      <select
                        value={entry.status}
                        onChange={(e) =>
                          updateQueueStatus(entry.id, e.target.value)
                        }
                        className="bg-gray-600 border border-gray-500 rounded px-3 py-1 text-sm min-w-[120px]"
                      >
                        <option value="waiting">Waiting</option>
                        <option value="with_doctor">With Doctor</option>
                        <option value="completed">Completed</option>
                      </select>

                      <select
                        value={entry.priority}
                        onChange={(e) =>
                          updateQueuePriority(entry.id, e.target.value)
                        }
                        className="bg-gray-600 border border-gray-500 rounded px-3 py-1 text-sm"
                      >
                        <option value="normal">Normal</option>
                        <option value="urgent">Urgent</option>
                      </select>

                      <button
                        onClick={() => removeFromQueue(entry.id)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {filteredQueueEntries.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    {queueFilter !== "All" || queueSearchTerm
                      ? "No patients match the current filter/search"
                      : "No patients in queue"}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowNewPatientModal(true)}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Patient to Queue</span>
              </button>
            </div>

            {/* Doctors Section */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Available Doctors</h2>
              <div className="space-y-4">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-medium">{doctor.name}</h3>
                        <p className="text-sm text-gray-400">
                          {doctor.specialization}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span
                        className={`px-2 py-1 rounded text-xs text-white ${getStatusColor(
                          doctor.status
                        )}`}
                      >
                        {doctor.status.replace("_", " ").toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-400">
                        📅 Next available:{" "}
                        {doctor.status === "available" ? "Now" : "2:30 PM"}
                      </span>
                      <button
                        onClick={() => viewDoctorDetails(doctor)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm flex items-center space-x-2"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Schedule</span>
                      </button>
                    </div>
                  </div>
                ))}

                {doctors.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <p>No doctors found.</p>
                    <button
                      onClick={async () => {
                        try {
                          await doctorsAPI.seed();
                          await loadDoctors();
                        } catch (error) {
                          console.error("Failed to seed doctors:", error);
                        }
                      }}
                      className="mt-2 text-blue-400 hover:text-blue-300 underline"
                    >
                      Add Sample Doctors
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Appointments Management Tab */}
        {activeTab === "appointments" && (
          <div className="space-y-6">
            {/* Appointments List */}
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">
                  Appointment Management
                </h2>
                <div className="flex items-center space-x-4">
                  <select
                    value={appointmentFilter}
                    onChange={(e) => setAppointmentFilter(e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm"
                  >
                    <option value="All">All</option>
                    <option value="Today">Today</option>
                    <option value="This Week">This Week</option>
                    <option value="Booked">Booked</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search patients"
                      className="bg-gray-700 border border-gray-600 rounded pl-10 pr-4 py-2 text-sm w-64"
                      value={appointmentSearchTerm}
                      onChange={(e) => setAppointmentSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {filteredAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
                  >
                    <div>
                      <h3 className="font-medium">
                        {appointment.patient.name}
                      </h3>
                      <p className="text-sm text-gray-400">
                        👨‍⚕️ {appointment.doctor.name}
                      </p>
                      <p className="text-sm text-gray-400">
                        🗓️ {formatDate(appointment.appointmentDate)} at{" "}
                        {formatTime(appointment.appointmentTime)}
                      </p>
                      {appointment.notes && (
                        <p className="text-sm text-gray-400 mt-1">
                          📝 {appointment.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-4">
                      <span
                        className={`px-3 py-1 rounded text-sm text-white ${getStatusColor(
                          appointment.status
                        )}`}
                      >
                        {appointment.status.toUpperCase()}
                      </span>
                      <select
                        value={appointment.status}
                        onChange={(e) =>
                          updateAppointmentStatus(
                            appointment.id,
                            e.target.value
                          )
                        }
                        className="bg-gray-600 border border-gray-500 rounded px-3 py-1 text-sm"
                      >
                        <option value="booked">Booked</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="rescheduled">Rescheduled</option>
                      </select>
                    </div>
                  </div>
                ))}

                {filteredAppointments.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    {appointmentFilter !== "All" || appointmentSearchTerm
                      ? "No appointments match the current filter/search"
                      : "No appointments scheduled"}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowAppointmentModal(true)}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg"
              >
                Schedule New Appointment
              </button>
            </div>
          </div>
        )}

        {/* Staff Management Section - Only for Admins */}
        {user?.role === 'admin' && (
          <div className="bg-gray-800 rounded-lg p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
              <UserPlus className="w-6 h-6" />
              <span>Staff Management</span>
            </h2>
            <p className="text-gray-400 mb-4">
              As an administrator, you can add new front desk staff members to the system.
            </p>
            
            <button
              onClick={() => setShowAddStaffModal(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Staff Member</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Patient Modal */}
      {showNewPatientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">
              Add New Patient to Queue
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Patient Name
                </label>
                <input
                  type="text"
                  value={newPatient.patientName}
                  onChange={(e) =>
                    setNewPatient({
                      ...newPatient,
                      patientName: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  placeholder="Enter patient name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Priority
                </label>
                <select
                  value={newPatient.priority}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, priority: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewPatientModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={addToQueue}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                Add to Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Appointment Modal */}
      {showAppointmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Schedule New Appointment
              </h3>
              <button
                onClick={() => setShowAppointmentModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Patient Name *
                </label>
                <input
                  type="text"
                  value={newAppointment.patientName}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      patientName: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  placeholder="Patient name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Doctor *
                </label>
                <select
                  value={newAppointment.doctorId}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      doctorId: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  required
                >
                  <option value="">Select a doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Date *</label>
                <input
                  type="date"
                  value={newAppointment.appointmentDate}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      appointmentDate: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Time *</label>
                <input
                  type="time"
                  value={newAppointment.appointmentTime}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      appointmentTime: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={newAppointment.notes}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      notes: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 h-20 resize-none"
                  placeholder="Additional notes..."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAppointmentModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={scheduleAppointment}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                Schedule Appointment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add New Staff Member</h3>
              <button
                onClick={() => setShowAddStaffModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Username *</label>
                <input
                  type="text"
                  value={newStaff.username}
                  onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  placeholder="Enter username"
                  required
                  minLength={3}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Email *</label>
                <input
                  type="email"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  placeholder="Enter email address"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Password *</label>
                <input
                  type="password"
                  value={newStaff.password}
                  onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  placeholder="Enter password (min 6 characters)"
                  required
                  minLength={6}
                />
              </div>

              <div className="bg-blue-900 border border-blue-700 rounded p-3">
                <p className="text-blue-300 text-sm">
                  ℹ️ New staff members will be given "Front Desk" role and can access queue and appointment management.
                </p>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddStaffModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={addStaffMember}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded"
              >
                Add Staff Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Details Modal */}
      {showDoctorDetailsModal && selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96 max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Doctor Details</h3>
              <button
                onClick={() => setShowDoctorDetailsModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xl font-semibold">
                    {selectedDoctor.name}
                  </h4>
                  <p className="text-gray-400">
                    {selectedDoctor.specialization}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs text-white ${getStatusColor(
                      selectedDoctor.status
                    )}`}
                  >
                    {selectedDoctor.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-gray-400">Gender</p>
                  <p className="text-white">
                    {selectedDoctor.gender || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400">Location</p>
                  <p className="text-white">
                    {selectedDoctor.location || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400">Phone</p>
                  <p className="text-white">
                    {selectedDoctor.phone || "Not specified"}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="text-white">
                    {selectedDoctor.email || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h5 className="text-sm font-medium text-gray-300 mb-3">
                  Today's Schedule
                </h5>
                <div className="space-y-2">
                  {/* Mock schedule - in a real app, this would come from the backend */}
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">9:00 AM - 10:00 AM</span>
                    <span className="text-xs text-green-400">Available</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">10:00 AM - 11:00 AM</span>
                    <span className="text-xs text-blue-400">Booked</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">11:00 AM - 12:00 PM</span>
                    <span className="text-xs text-green-400">Available</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">2:00 PM - 3:00 PM</span>
                    <span className="text-xs text-blue-400">Booked</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">3:00 PM - 4:00 PM</span>
                    <span className="text-xs text-green-400">Available</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-700">
                <p className="text-sm text-gray-400">
                  Next Available:{" "}
                  {selectedDoctor.status === "available"
                    ? "Now"
                    : "Tomorrow 9:00 AM"}
                </p>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowDoctorDetailsModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;