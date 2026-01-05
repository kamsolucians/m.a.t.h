# Manual Testing Guide

This guide outlines how to manually test the key features of the application, including the recently added Polling and Reminders features.

## Prerequisites

1.  Ensure the application is running (`npm run dev`).
2.  Ensure the backend is running (if testing locally) or deployed.

## Test Scenarios

### 1. Request Polling (Real-time Updates)

**Objective**: Verify that dashboards update automatically when new requests are created.

**Steps**:
1.  Open the application in two different browser windows/tabs.
    *   **Tab A**: Log in as an **Admin** (or Technician). Go to the Dashboard.
    *   **Tab B**: Log in as a **Client**.
2.  In **Tab B (Client)**:
    *   Click "New Request".
    *   Fill out the form and submit.
3.  In **Tab A (Admin)**:
    *   **Do not refresh the page.**
    *   Wait for approximately 10-15 seconds.
    *   **Expected Result**: The new request should appear in the list automatically.
    *   **Note**: If you are filtering the list (e.g., by status), ensure the new request matches the filter.

### 2. Technician Reminders

**Objective**: Verify that technicians can manage their reminders.

**Steps**:
1.  Log in as a **Technician**.
2.  Navigate to the **Technician Dashboard**.
3.  **Verify Layout**: You should see the "Job Management" board on the left and "Reminders" sidebar on the right.
4.  **Verify Mock Data**: You should see some sample reminders (e.g., "Follow up with client").
5.  **Snooze Reminder**:
    *   Click "Snooze" on an active reminder.
    *   **Expected Result**: The reminder should remain in the list, but its due time might update (mock logic adds 1 hour).
6.  **Complete Reminder**:
    *   Click "Mark Done" on a reminder.
    *   **Expected Result**: The reminder should move to the "Completed" section at the bottom of the list (or become grayed out).
7.  **Persistence**:
    *   Refresh the page.
    *   **Expected Result**: The completed reminder should remain completed.

### 3. Dashboard Views

**Objective**: Verify the different view modes on the main dashboard.

**Steps**:
1.  Log in as any user.
2.  Go to the Dashboard.
3.  **List View**: Verify requests are shown in a grid.
4.  **Board View**:
    *   Click the "Board" icon (middle icon in the view switcher).
    *   **Expected Result**: Requests should be organized in columns by status (Pending, In Progress, Completed, Cancelled).
5.  **Calendar View**:
    *   Click the "Calendar" icon.
    *   **Expected Result**: Requests should be shown on a calendar based on their preferred service time.

### 4. Error Handling

**Objective**: Verify that the application handles network errors gracefully.

**Steps**:
1.  Simulate a network failure (e.g., go offline or stop the backend).
2.  Refresh the Dashboard.
3.  **Expected Result**: You should see a red error message "Failed to load requests" with a "Retry" button.
