FinanceFlow Expense Tracker

Objective: A responsive, single-page Expense Tracker web application designed to help users manage their personal finances by tracking income, expenses, and calculating net balance.

Technology Stack:

Frontend: HTML5, Tailwind CSS (for styling), JavaScript (Vanilla JS for logic).

Data Visualization: Chart.js.

Persistence: Local Storage (web browser persistence).

Features

1. Dashboard

Summary Cards: Displays Total Income, Total Expenses, and Net Balance (Income - Expenses).

Monthly Financial Flow (Bar Chart): Visualizes income vs. expenses over time (by month).

Expense Categories (Pie Chart): Breaks down total expenses by category (Food, Shopping, etc.).

Transaction History: Shows the 10 most recent transactions.

2. Income / Expenses Views

Transaction Form: Simple form for adding new transactions with fields for Description, Amount, Category, and Date.

History Table: Lists all corresponding transactions (Income or Expense).

Delete Functionality: Each transaction item has a delete button for removal.

Input Validation: Ensures all fields are filled, and the amount is a positive number.

How to Use

Open the Application: Open the index.html file in any modern web browser.

Navigation: Use the Sidebar on the left (or the menu button on mobile) to switch between:

Dashboard: View summaries and charts.

Income: Add and manage income entries.

Expenses: Add and manage expense entries.

Adding a Transaction:

Navigate to the Income or Expenses view.

Fill out the Description, Amount ($), select a Category, and set the Date.

Click the "Record Income" or "Record Expense" button.

Deleting a Transaction:

In the Income or Expenses history list, click the trash can icon next to the transaction you wish to remove.

Confirm the deletion in the pop-up modal.

Persistence: All data is saved automatically in your browser's local storage and will be available the next time you open the application on the same browser.