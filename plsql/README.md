# Phase V: PL/SQL Design Questions

**1. Which business problem does each of your procedures and functions solve, and why should that logic live in the database rather than in the application?**
The logic lives in the database to ensure data integrity and centralize business rules. For example, `process_sale` ensures that stock is deducted the exact moment a sale is recorded, preventing race conditions if multiple waiters use the system at once. Functions like `calculate_total_inventory_value` allow management to get real-time financial data without pulling millions of rows to an application.

**2. How will your code keep working if the data type or size of a column changes later?**
We use `%TYPE` anchoring (e.g., `Ingredients.Current_Stock%TYPE`) throughout our variables and parameters. If the column size changes from `NUMBER(10,2)` to `NUMBER(12,2)`, the PL/SQL code will automatically adapt without needing to be recompiled.

**3. Which values in your code might change in the future, and how will you avoid writing them directly into the code?**
Tax rates, minimum thresholds, and supplier IDs might change. Instead of hardcoding them, we read them from the `Ingredients` table or use constants declared at the top of the package.

**4. Which Oracle errors can each subprogram raise, and how will you turn them into messages a user can understand?**
Common errors include `NO_DATA_FOUND` (if an ID doesn't exist) and `ZERO_DIVIDE`. We use `EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('...')` to catch these and display a friendly message like "Error: Invalid Ingredient ID" instead of a raw Oracle stack trace.

**5. Where should each COMMIT happen: inside the procedure or in the program that calls it? Why?**
The `COMMIT` should happen inside the procedure for transactional consistency. If `process_sale` inserts an order AND deducts stock, both must succeed or fail together. By handling `COMMIT` and `ROLLBACK` inside the procedure's exception block, we guarantee atomicity.

**6. What does each window-function result tell you about your business, and what decision could someone make from it?**
The `RANK()` function tells us which ingredients are moving the fastest. Management can use this to decide which items to reorder first. The `SUM() OVER()` (running total) tells us daily revenue trends, helping managers see if sales are increasing or decreasing over the week.

**7. How will you prove that every object you created compiled without errors?**
We will run a query on `USER_OBJECTS` and show the "VALID" status for all our procedures, functions, and packages, accompanied by screenshots of the SQL Developer script output.

**8. What naming convention will you use for procedures, functions, packages, cursors, exceptions, parameters and variables, and why does a convention matter?**
- Procedures/Functions: `snake_case` with action verbs (e.g., `process_sale`).
- Variables: Prefixed with `v_` (e.g., `v_total`).
- Parameters: Prefixed with `p_` (e.g., `p_order_id`).
- Cursors: Prefixed with `c_` (e.g., `c_low_stock`).
A convention makes the code readable and prevents ambiguity (e.g., knowing instantly what is a local variable vs. a parameter).
