
// SmartBook AI - Interactive Application Prototype

document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    let appointments = [];
    let waitingList = [];
    let activityLog = [];
    let remindersSent = 0;
    let nextAppointmentId = 1;
    let nextWaitingId = 1;

    // Generate a local date for demonstration appointments
    function getDate(daysAhead = 0) {
        const date = new Date();
        date.setDate(date.getDate() + daysAhead);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Prevent user-entered text from being interpreted as HTML
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[character];
        });
    }

    // Simulated AI risk calculation
    function calculateRisk(previousMissed, leadTime) {
        const score = 10 + previousMissed * 20 + leadTime * 2;
        return Math.min(100, Math.max(0, score));
    }

    function getRiskLevel(score) {
        if (score >= 60) {
            return "High";
        }

        if (score >= 30) {
            return "Medium";
        }

        return "Low";
    }

    // Load fictional demonstration data
    function initializeDemo() {

        appointments = [
            {
                id: 1,
                customer: "Alex Morgan",
                service: "Haircut",
                date: getDate(1),
                time: "10:00",
                risk: calculateRisk(0, 2),
                status: "Confirmed"
            },
            {
                id: 2,
                customer: "Jamie Taylor",
                service: "Hair Styling",
                date: getDate(1),
                time: "11:30",
                risk: calculateRisk(3, 5),
                status: "Pending"
            },
            {
                id: 3,
                customer: "Chris Lee",
                service: "Beard Trim",
                date: getDate(1),
                time: "13:00",
                risk: calculateRisk(0, 3),
                status: "Confirmed"
            },
            {
                id: 4,
                customer: "Sam Wilson",
                service: "Haircut",
                date: getDate(2),
                time: "14:00",
                risk: calculateRisk(1, 5),
                status: "Pending"
            },
            {
                id: 5,
                customer: "Jordan Smith",
                service: "Hair Colouring",
                date: getDate(2),
                time: "15:30",
                risk: calculateRisk(0, 4),
                status: "Confirmed"
            }
        ];

        waitingList = [
            {
                id: 1,
                customer: "Casey Brown",
                service: "Haircut",
                status: "Waiting"
            },
            {
                id: 2,
                customer: "Robin Davis",
                service: "Hair Styling",
                status: "Waiting"
            }
        ];

        activityLog = [];
        remindersSent = 0;
        nextAppointmentId = 6;
        nextWaitingId = 3;

        $("searchInput").value = "";
        $("statusFilter").value = "All";

        $("bookingForm").reset();
        $("waitingForm").reset();

        $("appointmentDate").min = getDate();
        $("appointmentDate").value = getDate(1);

        $("appointmentMessage").textContent = "";
        $("bookingMessage").textContent = "";
        $("waitingMessage").textContent = "";

        addActivity("SmartBook AI demonstration initialized.");

        renderAll();
    }

    // Display feedback messages
    function showMessage(id, message, isError = false) {
        const element = $(id);

        element.textContent = message;
        element.classList.toggle("error", isError);
    }

    // Record activity
    function addActivity(message) {
        const time = new Date().toLocaleTimeString();

        activityLog.unshift({
            time: time,
            message: message
        });

        if (activityLog.length > 30) {
            activityLog.pop();
        }
    }

    // Display readable appointment time
    function formatTime(time) {
        const parts = time.split(":");
        const hour = Number(parts[0]);
        const minute = parts[1];

        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;

        return `${displayHour}:${minute} ${period}`;
    }

    // Render appointment management table
    function renderAppointments() {

        const search = $("searchInput").value.toLowerCase().trim();
        const filter = $("statusFilter").value;

        const filteredAppointments = appointments.filter(function (item) {

            const matchesSearch =
                item.customer.toLowerCase().includes(search) ||
                item.service.toLowerCase().includes(search);

            const matchesStatus =
                filter === "All" || item.status === filter;

            return matchesSearch && matchesStatus;
        });

        if (filteredAppointments.length === 0) {
            $("appointmentTable").innerHTML =
                '<tr><td colspan="7" class="empty-row">' +
                'No appointments found.</td></tr>';
            return;
        }

        $("appointmentTable").innerHTML =
            filteredAppointments.map(function (item) {

                const riskLevel = getRiskLevel(item.risk);
                const cancelled = item.status === "Cancelled";
                const confirmed = item.status === "Confirmed";

                return `
                    <tr>
                        <td>${escapeHTML(item.customer)}</td>
                        <td>${escapeHTML(item.service)}</td>
                        <td>${escapeHTML(item.date)}</td>
                        <td>${escapeHTML(formatTime(item.time))}</td>

                        <td>
                            <span class="badge ${riskLevel.toLowerCase()}">
                                ${riskLevel} ${item.risk}%
                            </span>
                        </td>

                        <td>
                            <span class="badge ${item.status.toLowerCase()}">
                                ${item.status}
                            </span>
                        </td>

                        <td>
                            <div class="action-buttons">

                                <button
                                    class="action-btn confirm"
                                    data-action="confirm"
                                    data-id="${item.id}"
                                    ${cancelled || confirmed ? "disabled" : ""}>
                                    Confirm
                                </button>

                                <button
                                    class="action-btn remind"
                                    data-action="remind"
                                    data-id="${item.id}"
                                    ${cancelled ? "disabled" : ""}>
                                    Remind
                                </button>

                                <button
                                    class="action-btn cancel"
                                    data-action="cancel"
                                    data-id="${item.id}"
                                    ${cancelled ? "disabled" : ""}>
                                    Cancel
                                </button>

                            </div>
                        </td>
                    </tr>
                `;
            }).join("");
    }

    // Render waiting list table
    function renderWaitingList() {

        if (waitingList.length === 0) {
            $("waitingTable").innerHTML =
                '<tr><td colspan="4" class="empty-row">' +
                'No waiting customers.</td></tr>';
            return;
        }

        $("waitingTable").innerHTML =
            waitingList.map(function (item) {

                return `
                    <tr>
                        <td>${escapeHTML(item.customer)}</td>
                        <td>${escapeHTML(item.service)}</td>

                        <td>
                            <span class="badge ${item.status.toLowerCase()}">
                                ${item.status}
                            </span>
                        </td>

                        <td>
                            <button
                                class="action-btn confirm"
                                data-waiting-id="${item.id}"
                                ${item.status === "Booked" ? "disabled" : ""}>
                                Assign Available Slot
                            </button>
                        </td>
                    </tr>
                `;
            }).join("");
    }

    // Update dashboard and reports
    function updateStatistics() {

        const total = appointments.length;

        const confirmed = appointments.filter(
            item => item.status === "Confirmed"
        ).length;

        const pending = appointments.filter(
            item => item.status === "Pending"
        ).length;

        const cancelled = appointments.filter(
            item => item.status === "Cancelled"
        ).length;

        const highRisk = appointments.filter(
            item => item.risk >= 60 &&
                    item.status !== "Cancelled"
        ).length;

        const waiting = waitingList.filter(
            item => item.status === "Waiting"
        ).length;

        $("totalAppointments").textContent = total;
        $("confirmedAppointments").textContent = confirmed;
        $("riskAppointments").textContent = highRisk;
        $("cancelledAppointments").textContent = cancelled;

        const confirmationRate =
            total ? (confirmed / total * 100).toFixed(1) : "0.0";

        const cancellationRate =
            total ? (cancelled / total * 100).toFixed(1) : "0.0";

        $("confirmationRate").textContent = confirmationRate + "%";
        $("cancellationRate").textContent = cancellationRate + "%";
        $("reminderCount").textContent = remindersSent;
        $("waitingCount").textContent = waiting;

        $("confirmedChartValue").textContent = confirmed;
        $("pendingChartValue").textContent = pending;
        $("cancelledChartValue").textContent = cancelled;

        $("confirmedBar").style.width =
            (total ? confirmed / total * 100 : 0) + "%";

        $("pendingBar").style.width =
            (total ? pending / total * 100 : 0) + "%";

        $("cancelledBar").style.width =
            (total ? cancelled / total * 100 : 0) + "%";
    }

    // Render activity log
    function renderActivityLog() {

        $("activityLog").innerHTML =
            activityLog.map(function (item) {
                return `
                    <li>
                        <strong>${escapeHTML(item.time)}</strong>
                        - ${escapeHTML(item.message)}
                    </li>
                `;
            }).join("");
    }

    // Refresh all application sections
    function renderAll() {
        renderAppointments();
        renderWaitingList();
        updateStatistics();
        renderActivityLog();
    }

    // Search and filter appointments
    $("searchInput").addEventListener("input", renderAppointments);

    $("statusFilter").addEventListener("change", renderAppointments);

    // Handle appointment actions
    $("appointmentTable").addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button || button.disabled) {
            return;
        }

        const id = Number(button.dataset.id);
        const action = button.dataset.action;

        const appointment = appointments.find(
            item => item.id === id
        );

        if (!appointment || appointment.status === "Cancelled") {
            return;
        }

        if (action === "confirm") {

            appointment.status = "Confirmed";

            showMessage(
                "appointmentMessage",
                appointment.customer + "'s appointment confirmed."
            );

            addActivity(
                "Appointment confirmed for " + appointment.customer + "."
            );

        } else if (action === "remind") {

            remindersSent++;

            showMessage(
                "appointmentMessage",
                "Reminder simulated for " + appointment.customer +
                ". No actual message was sent."
            );

            addActivity(
                "Appointment reminder simulated for " +
                appointment.customer + "."
            );

        } else if (action === "cancel") {

            const accepted = window.confirm(
                "Cancel the appointment for " +
                appointment.customer + "?"
            );

            if (!accepted) {
                return;
            }

            appointment.status = "Cancelled";

            showMessage(
                "appointmentMessage",
                "Appointment cancelled. The slot may now be assigned " +
                "to a matching waiting customer."
            );

            addActivity(
                "Appointment cancelled for " + appointment.customer + "."
            );
        }

        renderAll();
    });

    // Create a new appointment
    $("bookingForm").addEventListener("submit", function (event) {

        event.preventDefault();

        const customer = $("customerName").value.trim();
        const service = $("service").value;
        const date = $("appointmentDate").value;
        const time = $("appointmentTime").value;

        const previousMissed = Number($("previousMissed").value);
        const leadTime = Number($("bookingLeadTime").value);

        if (!customer || !service || !date || !time) {

            showMessage(
                "bookingMessage",
                "Please complete all required fields.",
                true
            );

            return;
        }

        if (date < getDate()) {

            showMessage(
                "bookingMessage",
                "Please select a current or future date.",
                true
            );

            return;
        }

        const existingBooking = appointments.some(function (item) {
            return item.date === date &&
                   item.time === time &&
                   item.status !== "Cancelled";
        });

        if (existingBooking) {

            showMessage(
                "bookingMessage",
                "This time slot is already booked. Select another time.",
                true
            );

            return;
        }

        const risk = calculateRisk(previousMissed, leadTime);

        appointments.push({
            id: nextAppointmentId++,
            customer: customer,
            service: service,
            date: date,
            time: time,
            risk: risk,
            status: "Pending"
        });

        showMessage(
            "bookingMessage",
            "Appointment created for " + customer +
            ". Simulated risk: " + getRiskLevel(risk) +
            " (" + risk + "%)."
        );

        addActivity(
            "New appointment created for " + customer +
            " with simulated risk score of " + risk + "%."
        );

        $("bookingForm").reset();
        $("appointmentDate").value = getDate(1);

        $("searchInput").value = "";
        $("statusFilter").value = "All";

        renderAll();
    });

    // Add a customer to the waiting list
    $("waitingForm").addEventListener("submit", function (event) {

        event.preventDefault();

        const customer = $("waitingName").value.trim();
        const service = $("waitingService").value;

        if (!customer || !service) {

            showMessage(
                "waitingMessage",
                "Please enter a customer name and preferred service.",
                true
            );

            return;
        }

        waitingList.push({
            id: nextWaitingId++,
            customer: customer,
            service: service,
            status: "Waiting"
        });

        showMessage(
            "waitingMessage",
            customer + " has been added to the waiting list."
        );

        addActivity(
            customer + " joined the waiting list for " + service + "."
        );

        $("waitingForm").reset();

        renderAll();
    });

    // Assign cancelled appointment slots to waiting customers
    $("waitingTable").addEventListener("click", function (event) {

        const button = event.target.closest("button[data-waiting-id]");

        if (!button || button.disabled) {
            return;
        }

        const id = Number(button.dataset.waitingId);

        const waitingCustomer = waitingList.find(
            item => item.id === id
        );

        if (!waitingCustomer || waitingCustomer.status !== "Waiting") {
            return;
        }

        const currentTime = new Date();

        const availableSlot = appointments.find(function (item) {

            const slotTime = new Date(item.date + "T" + item.time);

            const occupied = appointments.some(function (booking) {
                return booking.date === item.date &&
                       booking.time === item.time &&
                       booking.status !== "Cancelled";
            });

            return item.status === "Cancelled" &&
                   item.service === waitingCustomer.service &&
                   slotTime > currentTime &&
                   !occupied;
        });

        if (!availableSlot) {

            showMessage(
                "waitingMessage",
                "No matching cancelled appointment slot is available.",
                true
            );

            return;
        }

        appointments.push({
            id: nextAppointmentId++,
            customer: waitingCustomer.customer,
            service: waitingCustomer.service,
            date: availableSlot.date,
            time: availableSlot.time,
            risk: calculateRisk(0, 0),
            status: "Pending"
        });

        waitingCustomer.status = "Booked";

        showMessage(
            "waitingMessage",
            "Available slot assigned to " +
            waitingCustomer.customer + " on " +
            availableSlot.date + " at " +
            formatTime(availableSlot.time) + "."
        );

        addActivity(
            "Cancelled slot reassigned to waiting customer " +
            waitingCustomer.customer + "."
        );

        renderAll();
    });

    // Reset the prototype
    $("resetButton").addEventListener("click", function () {

        const accepted = window.confirm(
            "Reset the prototype to its original demonstration data?"
        );

        if (accepted) {
            initializeDemo();
        }
    });

    // Start the application
    initializeDemo();

});
