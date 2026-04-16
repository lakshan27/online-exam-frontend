import React, { useEffect, useState } from "react";
import API from "../services/api";
import jsPDF from "jspdf";
import Navbar from "../components/Navbar";

function Dashboard() {
  const [exams, setExams] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [hallTicket, setHallTicket] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [examStats, setExamStats] = useState([]);

  // form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  // ---------------- FETCH DATA ----------------
  useEffect(() => {
    fetchExams();
    fetchRegistrations();

    if (user?.user?.role === "admin") {
      fetchExamStats();
    }
  }, [user]);

  const fetchExams = async () => {
    try {
      const res = await API.get("/exams");
      setExams(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchRegistrations = async () => {
    try {
      const res = await API.get("/registrations/my");
      setRegistrations(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchExamStats = async () => {
    try {
      const res = await API.get("/exams/admin/stats");
      setExamStats(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- CREATE / UPDATE ----------------
  const handleCreateExam = async (e) => {
    e.preventDefault();

    try {
      if (editingExam) {
        await API.put(`/exams/${editingExam._id}`, {
          title,
          description,
          date,
          duration,
          startTime,
          endTime,
        });

        alert("Exam updated successfully!");
        setEditingExam(null);
      } else {
        await API.post("/exams", {
          title,
          description,
          date,
          duration,
          startTime,
          endTime,
        });

        alert("Exam created successfully!");
      }

      setTitle("");
      setDescription("");
      setDate("");
      setDuration("");
      setStartTime("");
      setEndTime("");

      fetchExams();
      fetchExamStats();
    } catch (err) {
      alert("Error saving exam");
    }
  };

  // ---------------- REGISTER ----------------
  const handleRegister = async (examId) => {
    try {
      await API.post("/registrations", { examId });
      alert("Registered successfully!");
      fetchRegistrations();
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  // ---------------- HALL TICKET ----------------
  const handleHallTicket = async (id) => {
    try {
      const res = await API.get(`/hallticket/${id}`);
      setHallTicket(res.data);
    } catch (err) {
      alert("Error generating hall ticket");
    }
  };

  // ---------------- PDF ----------------
  const downloadPDF = () => {
    if (!hallTicket) return;

    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Hall Ticket", 20, 20);

    doc.setFontSize(12);
    doc.text(`Number: ${hallTicket.hallTicketNumber}`, 20, 40);
    doc.text(`Name: ${hallTicket.studentName}`, 20, 50);
    doc.text(`Email: ${hallTicket.email}`, 20, 60);
    doc.text(`Exam: ${hallTicket.examTitle}`, 20, 70);
    doc.text(
      `Date: ${new Date(hallTicket.examDate).toLocaleDateString()}`,
      20,
      80
    );
    doc.text(`Duration: ${hallTicket.duration} mins`, 20, 90);

    doc.save("hallticket.pdf");
  };

  // ---------------- DELETE ----------------
  const handleDeleteExam = async (id) => {
    try {
      await API.delete(`/exams/${id}`);
      alert("Deleted successfully!");
      fetchExams();
      fetchExamStats();
    } catch (err) {
      alert("Error deleting exam");
    }
  };

  // ---------------- EDIT ----------------
  const handleEditExam = (exam) => {
    setEditingExam(exam);
    setTitle(exam.title);
    setDescription(exam.description);
    setDate(exam.date.split("T")[0]);
    setDuration(exam.duration);
    setStartTime(exam.startTime);
    setEndTime(exam.endTime);
  };

  return (
    <div>
      <Navbar />
      <h2>Dashboard</h2>

      {/* ================= ADMIN ================= */}
      {user?.user?.role === "admin" && (
        <div className="admin-panel">
          <h3>{editingExam ? "Edit Exam" : "Create Exam"}</h3>

          <form onSubmit={handleCreateExam}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />

            <button type="submit">
              {editingExam ? "Update Exam" : "Create Exam"}
            </button>
          </form>

          <h3>📊 Exam Statistics</h3>

          {examStats?.map((exam) => (
            <div key={exam._id} className="exam-card">
              <h3>{exam.title}</h3>
              <p>{exam.description}</p>
              <p>Date: {new Date(exam.date).toLocaleDateString()}</p>

              <p>
                👥 Registered Students:{" "}
                <b style={{ color: "green" }}>
                  {exam.registeredStudents}
                </b>
              </p>

              <button onClick={() => handleEditExam(exam)}>Edit</button>
              <button className="delete" onClick={() => handleDeleteExam(exam._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ================= EXAMS ================= */}
      <h3>Available Exams</h3>

      {exams?.map((exam) => (
        <div key={exam._id} className="exam-card">
          <h3>{exam.title}</h3>
          <p>{exam.description}</p>
          <p>Date: {new Date(exam.date).toLocaleDateString()}</p>
          <p>Start: {exam.startTime}</p>
          <p>End: {exam.endTime}</p>
          <p>Duration: {exam.duration} mins</p>

          {user?.user?.role === "student" && (
            <button onClick={() => handleRegister(exam._id)}>
              Register
            </button>
          )}
        </div>
      ))}

      {/* ================= REGISTRATIONS ================= */}
      {user?.user?.role === "student" && (
        <>
          <h3>My Registrations</h3>

          {registrations
  .filter((reg) => reg?.exam)
  .map((reg) => (
    <div key={reg._id} className="reg-card">
      <h3>{reg.exam.title}</h3>
      <p>{reg.exam.description}</p>
      

      <p>Date: {new Date(reg.exam.date).toLocaleDateString()}</p>

      <p>Duration: {reg.exam.duration} mins</p>

      <p>Start Time: {reg.exam.startTime}</p>

      <p>End Time: {reg.exam.endTime}</p>

      <button onClick={() => handleHallTicket(reg._id)}>
        Generate Hall Ticket
      </button>
    </div>
  ))}
        </>
      )}

      {/* ================= HALL TICKET ================= */}
      {hallTicket && (
        <div className="exam-card">
          <h3>Hall Ticket</h3>

          <p>Number: {hallTicket.hallTicketNumber}</p>
          <p>Name: {hallTicket.studentName}</p>
          <p>Email: {hallTicket.email}</p>
          <p>Exam: {hallTicket.examTitle}</p>
          <p>Date: {new Date(hallTicket.examDate).toLocaleDateString()}</p>
          <p>Duration: {hallTicket.duration} mins</p>

          <button onClick={downloadPDF}>Download PDF</button>
        </div>
      )}
    </div>
  );
}

export default Dashboard;