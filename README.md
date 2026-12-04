# Employee Attendance Management

A browser-based data structures project that visualizes employee attendance records and hash-table operations. The application supports linear probing, quadratic probing, and double hashing, along with linked-list representations and performance comparisons.

## Features

- Add employee records with ID, name, department, designation, present days, and working days
- Automatically calculate monthly attendance percentage
- Visualize employee records in a master linked list
- Insert employees using:
  - Linear probing
  - Quadratic probing
  - Double hashing
- Advance insertions step-by-step or use auto-play
- Search for and delete employees in each hashing method
- View collision traces, probe counts, load factors, and operation timings
- Compare methods using charts and benchmarks
- Reset all records and visualization state

## Hashing Methods

| Method | Formula |
|---|---|
| Linear probing | `hᵢ(key) = (h(key) + i) % 10` |
| Quadratic probing | `hᵢ(key) = (h(key) + i²) % 10` |
| Double hashing | `hᵢ(key) = (h₁(key) + i × h₂(key)) % 10` |

The primary hash function is:

```text
h(key) = key % 10
```

## Project Structure

```text
.
├── index.html    # Application structure and user interface
├── style.css     # Responsive layout and visual styles
├── script.js     # Linked lists, hashing, visualizations, and benchmarks
├── Employee.c    # Console-based C implementation using linear probing
└── README.md
```

## Run the Web Application

No dependencies or build tools are required.

1. Clone the repository:

```bash
git clone https://github.com/Disha-Sharma123/Employee-Attendance-Management.git
```

2. Open the project directory:

```bash
cd Employee-Attendance-Management
```

3. Open `index.html` in a web browser.

You can also use a local server, for example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Run the C Implementation

Compile and run the linear-probing console program:

```bash
gcc Employee.c -o employee
./employee
```

On Windows, run the generated executable:

```powershell
employee.exe
```

The C program provides a menu for inserting, searching, deleting, and displaying employee records and the hash table.

## Complexity

| Case | Time Complexity |
|---|---|
| Average insertion, search, and deletion | `O(1)` |
| Worst-case insertion, search, and deletion | `O(n)` |
| Linked-list traversal | `O(n)` |
| Hash-table space | `O(m)` |

Here, `n` is the number of employees and `m` is the hash-table capacity.
