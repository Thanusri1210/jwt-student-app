import Swal from "sweetalert2";
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app-backend.onrender.com/api";


function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");

    // Login and receive the JWT from Express
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            await fetchStudents(receivedToken);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Login failed"
            );
        }
    };

    // Call a protected API with the Bearer token
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };

    // Add a student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const addedName = name;
            const addedCourse = course;

            setName("");
            setCourse("");
            setMessage("");
            await fetchStudents();

            Swal.fire({
                icon: "success",
                title: "Student Added!",
                html: `<b>${addedName}</b> (${addedCourse}) has been added successfully.`,
                confirmButtonText: "Great!",
                confirmButtonColor: "#1d4ed8",
                background: "#ffffff",
                color: "#1e293b",
                timer: 2500,
                timerProgressBar: true
            });
        } catch (error) {
            setMessage("");

            Swal.fire({
                icon: "warning",
                title: "Duplicate Record Detected!",
                text: error.response?.data?.message || "This student and course already exist.",
                confirmButtonText: "Got it",
                confirmButtonColor: "#dc2626",
                background: "#fff5f5",
                color: "#7f1d1d",
                iconColor: "#dc2626"
            });
        }
    };

    // Delete a student
    const deleteStudent = async (id) => {
        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Student deleted successfully!");
            await fetchStudents();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to delete student"
            );
        }
    };

    // Edit a student using SweetAlert2 modal
    const editStudent = async (student) => {
        const { value: formValues } = await Swal.fire({
            title: "Edit Student",
            html: `
                <input id="swal-name" class="swal2-input" placeholder="Student Name" value="${student.name}">
                <input id="swal-course" class="swal2-input" placeholder="Course" value="${student.course}">
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: "Update",
            confirmButtonColor: "#1d4ed8",
            cancelButtonColor: "#64748b",
            preConfirm: () => {
                const updatedName = document.getElementById("swal-name").value.trim();
                const updatedCourse = document.getElementById("swal-course").value.trim();
                if (!updatedName || !updatedCourse) {
                    Swal.showValidationMessage("Both Name and Course are required");
                    return false;
                }
                return { name: updatedName, course: updatedCourse };
            }
        });

        if (formValues) {
            try {
                await axios.put(
                    `${API}/students/${student.id}`,
                    formValues,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setMessage("");
                await fetchStudents();

                Swal.fire({
                    icon: "success",
                    title: "Updated!",
                    text: "Student record updated successfully.",
                    confirmButtonColor: "#1d4ed8",
                    timer: 2000,
                    timerProgressBar: true
                });
            } catch (error) {
                Swal.fire({
                    icon: "warning",
                    title: "Update Failed",
                    text: error.response?.data?.message || "Unable to update student",
                    confirmButtonColor: "#dc2626"
                });
            }
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");
    };

    return (
        <div className="container">
            <h1>Secure Student Management</h1>
            <p className="message">{message}</p>

            {!token ? (
                <form onSubmit={handleLogin} className="login">
                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>
                </form>
            ) : (
                <div>
                    <h2>Student Dashboard</h2>
                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>Logout</button>
                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    <form onSubmit={addStudent} className="add-form">
                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">Add Student</button>
                    </form>

                    <h3>Student List</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map(student => (
                                <tr key={student.id}>
                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <button
                                            onClick={() => editStudent(student)}
                                            style={{
                                                marginRight: "8px",
                                                backgroundColor: "#f59e0b",
                                                color: "white"
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default App;