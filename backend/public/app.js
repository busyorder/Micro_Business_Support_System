const API = "http://localhost:3000";
const userId = localStorage.getItem("userId");

let financeChart;


/* =========================
   AUTHENTICATION
========================= */

// =========================
// REGISTER
// =========================
function register() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const password = document.getElementById("password").value;

   if (!name || !email || !mobile || !password) {
    alert("All fields are required");
    return;
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Enter a valid email address");
    return;
}

if (!/^[0-9]{10}$/.test(mobile)) {
    alert("Enter correct mobile number");
    return;
}

if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password)) {
    alert("Password must be at least 8 characters and include uppercase, lowercase, number, and special character");
    return;
}

    fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, mobile, password })
    })

    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Registered successfully");
            location.href = "login.html";
        } else {
            alert(data.message);
        }
    });
}

// =========================
// LOGIN
// =========================
function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        alert("Email and password required");
        return;
    }

    fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {

            // ✅ SAVE CORRECT NAME
            localStorage.setItem("userId", data.userId);
            localStorage.setItem("userName", data.name);

            location.href = "dashboard.html";

        } else {
            alert(data.message);
        }
    });
     res.json({
        success: true,
        userId: user._id,
        name: user.name
    });
}


// =========================
// LOGOUT
// =========================
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

/* =========================
   CUSTOMER
========================= */

function addCustomer() {
    const cname = document.getElementById("cname");
    const cphone = document.getElementById("cphone");
    const cemail = document.getElementById("cemail");

    const name = cname.value.trim();
    const phone = cphone.value.trim();
    const email = cemail.value.trim();

    if (!name || !phone) {
        alert("Customer name and phone are required");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter valid 10-digit mobile number");
        return;
    }

    fetch(`${API}/customers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            name,
            phone,
            email
        })
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Failed to add customer");
        }
        return res.json();
    })
    .then(data => {
        alert("Customer added successfully");
        cname.value = "";
        cphone.value = "";
        cemail.value = "";
        loadDashboard();
    })
    .catch(err => {
        console.error(err);
        alert("Error adding customer. Check console.");
    });
}


/* =========================
   PRODUCT
========================= */

function addProduct() {

    const nameInput = document.getElementById("pname");
    const priceInput = document.getElementById("price");
    const imageInput = document.getElementById("pimage");

    const name = nameInput.value.trim();
    const price = Number(priceInput.value.trim());

    if (!name || !price) {
        alert("Product name and price required");
        return;
    }

    if (isNaN(price) || price <= 0) {
        alert("Enter valid price");
        return;
    }

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("name", name);
    formData.append("price", price);

    if (imageInput.files[0]) {
        formData.append("image", imageInput.files[0]);
    }

    fetch(`${API}/products`, {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Product added successfully");
            nameInput.value = "";
            priceInput.value = "";
            imageInput.value = "";
            loadProducts();
        } else {
            alert("Failed to add product");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}

function renderProduct(p) {
    return `
        <tr>
            <td>${p.name}</td>
            <td>₹${p.price}</td>
            <td>
                ${p.image
                            ? `<img src="/uploads/${p.image}" 
                                    style="
                                        width:60px;
                                        height:60px;
                                        object-fit:cover;
                                        border-radius:8px;
                                        border:1px solid #ddd;
                                        display:block;
                                        margin:auto;
                                    ">`
                            : `<span style="color:#888;">No Image</span>`
                        }
            </td>
            <td>
                <button onclick="deleteProduct('${p._id}')">
                    Delete
                </button>
            </td>
        </tr>
    `;
}

function loadProducts() {

    fetch(`${API}/products/${userId}`)
    .then(res => res.json())
    .then(data => {

        // ✅ ADD IT RIGHT HERE
        if (!Array.isArray(data)) {
            console.error("Invalid API response:", data);
            return;
        }

        const container = document.getElementById("productList");
        const salesDropdown = document.getElementById("salesProduct");

        if (container) container.innerHTML = "";
        if (salesDropdown) salesDropdown.innerHTML = "";

        if (!data.length) {
            if (container)
                container.innerHTML = "<tr><td colspan='4'>No products found</td></tr>";
            return;
        }

        data.forEach(p => {
            if (container) {
                container.innerHTML += renderProduct(p);
            }

            if (salesDropdown) {
                salesDropdown.innerHTML += `
                    <option value="${p._id}" data-price="${p.price}" data-name="${p.name}">
                        ${p.name} - ₹${p.price}
                    </option>
                `;
            }
        });
    });
}

function deleteProduct(id) {

    if (!confirm("Are you sure you want to delete this product?")) return;

    fetch(`${API}/products/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadProducts();
        } else {
            alert("Failed to delete product");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}


/* =========================
   SAVE BUSINESS
========================= */
function saveBusiness() {

    const businessName = document.getElementById("bname").value.trim();
    const ownerName = document.getElementById("owner").value.trim();
    const businessType = document.getElementById("btype").value.trim();
    const contact = document.getElementById("bcontact").value.trim();
    const role = document.getElementById("role").value;

    if (!businessName || !ownerName) {
        alert("Business name and owner name are required");
        return;
    }

    if (contact && !/^[0-9]{10}$/.test(contact)) {
        alert("Enter valid 10-digit contact number");
        return;
    }

    fetch(`${API}/business`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            businessName,
            ownerName,
            businessType,
            contact,
            role
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Business added successfully");

            document.getElementById("bname").value = "";
            document.getElementById("owner").value = "";
            document.getElementById("btype").value = "";
            document.getElementById("bcontact").value = "";

            loadBusinesses();
        } else {
            alert("Failed to save business");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}

/* =========================
   LOAD BUSINESSES
========================= */
function loadBusinesses() {
    fetch(`${API}/business/${userId}`)
        .then(res => res.json())
        .then(data => {

            const container = document.getElementById("businessResult");

            if (!data.length) {
                container.innerHTML = "<p>No business profiles added yet.</p>";
                return;
            }

            container.innerHTML = data.map(b => `
                <div style="border:1px solid #ddd; padding:10px; margin-bottom:10px;">
                    <h4>${b.businessName}</h4>
                    <p><strong>Owner:</strong> ${b.ownerName}</p>
                    <p><strong>Type:</strong> ${b.businessType || '-'}</p>
                    <p><strong>Contact:</strong> ${b.contact || '-'}</p>
                    <p><strong>Role:</strong> ${b.role}</p>
                    <button onclick="deleteBusiness('${b._id}')"
                        style="background:red;color:white;border:none;padding:5px 10px;">
                        Delete
                    </button>
                </div>
            `).join("");
        });
}

/* =========================
   DELETE BUSINESS
========================= */
function deleteBusiness(id) {

    if (!confirm("Are you sure you want to delete this business?")) return;

    fetch(`${API}/business/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadBusinesses();
        } else {
            alert("Failed to delete");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}


/* =========================
   SALES / EXPENSE / MARKETING / LOAN
========================= */

/* =========================
   ADD SALES
========================= */
function addSales() {

    const productSelect = document.getElementById("salesProduct");
    const qtyInput = document.getElementById("salesQty");

    if (!productSelect || !qtyInput) return;

    const selected = productSelect.options[productSelect.selectedIndex];
    const productId = selected.value;
    const productName = selected.dataset.name;
    const price = Number(selected.dataset.price);
    const quantity = Number(qtyInput.value);

    if (!quantity || quantity <= 0) {
        alert("Enter valid quantity");
        return;
    }

    const total = price * quantity;

    fetch(`${API}/sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            productId,
            productName,
            quantity,
            amount: total
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Sale added successfully");
            qtyInput.value = "";
            document.getElementById("salesTotal").innerText = "0";
            loadSales();
        } else {
            alert("Failed to save sale");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}
/* =========================
   LOAD SALES
========================= */
function loadSales() {

    fetch(`${API}/sales/${userId}`)
    .then(res => res.json())
    .then(data => {

        const container = document.getElementById("salesList");

        if (!container) return;

        if (!data.length) {
            container.innerHTML = "<li>No sales records found.</li>";
            return;
        }

        container.innerHTML = data.map(s => `
            <li>
                ${s.productName} × ${s.quantity} = ₹${s.amount}
                <button onclick="deleteSales('${s._id}')"
                    style="background:red;color:white;border:none;padding:3px 8px;">
                    Delete
                </button>
            </li>
        `).join("");
    });
}
/* =========================
   DELETE SALES
========================= */
function deleteSales(id) {

    if (!confirm("Are you sure you want to delete this sale?")) return;

    fetch(`${API}/sales/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadSales();
        } else {
            alert("Failed to delete sale");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}
/* =========================
   EDIT SALES
========================= */
function editSales(id, currentAmount) {

    const newAmount = prompt("Enter new sales amount:", currentAmount);

    if (!newAmount) return;

    const amountNumber = Number(newAmount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
        alert("Invalid amount");
        return;
    }

    fetch(`${API}/sales/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            amount: amountNumber
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadSales();
        } else {
            alert("Failed to update sale");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}


/* =========================
   ADD EXPENSE
========================= */
function addExpense() {

    const categoryInput = document.getElementById("expenseCategory");
    const amountInput = document.getElementById("expenseAmount");

    const category = categoryInput.value.trim();
    const amountValue = amountInput.value.trim();

    if (!amountValue) {
        alert("Enter expense amount");
        return;
    }

    const amount = Number(amountValue);

    if (isNaN(amount) || amount <= 0) {
        alert("Enter valid positive amount");
        return;
    }

    fetch(`${API}/expense`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            category,
            amount
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Expense added successfully");
            categoryInput.value = "";
            amountInput.value = "";
            loadExpenses();
        } else {
            alert(data.message || "Failed to save expense");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}
/* =========================
   LOAD EXPENSES
========================= */
function loadExpenses() {

    fetch(`${API}/expense/${userId}`)
    .then(res => res.json())
    .then(data => {

        const container = document.getElementById("expenseList");

        if (!data.length) {
            container.innerHTML = "<li>No expense records found.</li>";
            return;
        }

        container.innerHTML = data.map(e => `
            <li>
                ${e.category || "General"} - ₹${e.amount}
                <button onclick="editExpense('${e._id}', '${e.category}', ${e.amount})">
                    Edit
                </button>
                <button onclick="deleteExpense('${e._id}')"
                    style="background:red;color:white;border:none;padding:3px 8px;">
                    Delete
                </button>
            </li>
        `).join("");
    });
}
/* =========================
   DELETE EXPENSE
========================= */
function deleteExpense(id) {

    if (!confirm("Are you sure you want to delete this expense?")) return;

    fetch(`${API}/expense/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadExpenses();
        } else {
            alert("Failed to delete expense");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}
/* =========================
   EDIT EXPENSE
========================= */
function editExpense(id, currentCategory, currentAmount) {

    const newCategory = prompt("Enter category:", currentCategory);
    if (newCategory === null) return;

    const newAmount = prompt("Enter new amount:", currentAmount);
    if (newAmount === null) return;

    const amountNumber = Number(newAmount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
        alert("Invalid amount");
        return;
    }

    fetch(`${API}/expense/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            category: newCategory,
            amount: amountNumber
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadExpenses();
        } else {
            alert("Failed to update expense");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}



/* =========================
   ADD MARKETING
========================= */
function addMarketing() {

    const marketingInput = document.getElementById("marketingAmount");
    const categoryInput = document.getElementById("marketingCategory");
    const category = categoryInput.value.trim();     
    const amountValue = marketingInput.value.trim();
     categoryInput.value = "";
        marketingInput.value = "";

    if (!amountValue) {
        alert("Enter marketing amount");
        return;
    }

    const amountNumber = Number(amountValue);

    if (isNaN(amountNumber) || amountNumber <= 0) {
        alert("Enter valid positive marketing amount");
        return;
    }

    fetch(`${API}/marketing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            category,
            purpose: "Marketing",
            amount: amountNumber
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Marketing expense added successfully");
            categoryInput.value = "";
            marketingInput.value = "";
            loadMarketing();
        } else {
            alert(data.message || "Failed to save marketing");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}
/* =========================
   LOAD MARKETING
========================= */
function loadMarketing() {

    fetch(`${API}/marketing/${userId}`)
    .then(res => res.json())
    .then(data => {

        const container = document.getElementById("marketingList");
        if (!container) return;

        if (!Array.isArray(data) || data.length === 0) {
            container.innerHTML = "<li>No marketing records found.</li>";
            return;
        }

        container.innerHTML = data.map(m => `
            <li>
                ${m.category?.trim() || "General"} - ₹${m.amount}
        
                <button onclick="editMarketing('${m._id}', ${m.amount}, '${m.category || ""}')">
                    Edit
                </button>
                <button onclick="deleteMarketing('${m._id}')"
                    style="background:red;color:white;border:none;padding:3px 8px;">
                    Delete
                </button>
            </li>
        `).join("");
    });
}
/* =========================
   DELETE MARKETING
========================= */
function deleteMarketing(id) {

    if (!confirm("Are you sure you want to delete this marketing record?")) return;

    fetch(`${API}/marketing/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadMarketing();
        } else {
            alert("Failed to delete marketing record");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}
/* =========================
   EDIT MARKETING
========================= */
function editMarketing(id, currentAmount, currentCategory) {

    const newCategory = prompt("Enter category:", currentCategory);
    if (newCategory === null) return;

    const newAmount = prompt("Enter new marketing amount:", currentAmount);
    if (newAmount === null) return;

    const amountNumber = Number(newAmount);
    categorySelect.value = currentCategory;

    if (isNaN(amountNumber) || amountNumber <= 0) {
        alert("Invalid amount");
        return;
    }

    fetch(`${API}/marketing/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            category: newCategory,
            amount: amountNumber
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadMarketing();
        } else {
            alert("Failed to update marketing record");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Server error");
    });
}

/* =========================
   DASHBOARD SUMMARY
========================= */

async function loadDashboard() {
    if (!userId) return;

    document.getElementById("userName").innerText =
        `Welcome, ${localStorage.getItem("userName") || "User"}`;

        

    // ======================Customers=====================

    const customers = await fetch(`${API}/customers/${userId}`).then(r => r.json());
    document.getElementById("totalCustomers").innerText = customers.length;

    const customerList = document.getElementById("customerList");
    if (customerList) {
        customerList.innerHTML = "";
        customers.forEach(c => {
            customerList.innerHTML += `
                <tr>
                    <td>${c.name}</td>
                    <td>${c.phone}</td>
                    <td>${c.email || ""}</td>
                </tr>
            `;
        });
    }

    //====================== Products==================

    const products = await fetch(`${API}/products/${userId}`).then(r => r.json());
    document.getElementById("totalProducts").innerText = products.length;
     const productList = document.getElementById("productList");
    if (productList) {
        productList.innerHTML = "";
        products.forEach(p => {
            productList.innerHTML += `
                <tr>
                    <td>${p.name}</td>
                    <td>₹${p.price}</td>
                    <td>
                        ${p.image
                            ? `<img src="/uploads/${p.image}" 
                                    style="
                                        width:60px;
                                        height:60px;
                                        object-fit:cover;
                                        border-radius:8px;
                                        border:1px solid #ddd;
                                        display:block;
                                        margin:auto;
                                    ">`
                            : `<span style="color:#888;">No Image</span>`
                        }
                    </td>
                    <td> 
                        <button onclick="deleteProduct('${p._id}')">Delete</button>
                    </td>
                </tr>
            `;
        });
    }

    // ================= SALES =================
        const salesRes = await fetch(`${API}/sales/${userId}`);
        const salesData = await salesRes.json();

        const sales = Array.isArray(salesData) ? salesData : [];

        const totalIncome = sales.reduce(
            (sum, s) => sum + Number(s.amount || 0),
            0
        );

        const salesList = document.getElementById("salesList");

        if (salesList) {
            salesList.innerHTML = "";

            if (sales.length === 0) {
                salesList.innerHTML = "<li>No sales records found.</li>";
            } else {
                sales.forEach(s => {
                    salesList.innerHTML += `<li>₹${s.amount} - ${s.productName || "-"}</li>`;
                    salesList.innerHTML += `<button onclick="editSales('${s._id}', ${s.amount})">Edit</button>
                    <button onclick="deleteSales('${s._id}')"
                        style="background:red;color:white;border:none;padding:10px 20px;">
                        Delete
                    </button>`;
                });
            }
        }

    document.getElementById("totalIncome").innerText = `₹${totalIncome}`;

   // ================= BUSINESS PROFILE =================
const response = await fetch(`${API}/business/${userId}`);
const data = await response.json();

console.log("Business Data:", data);

const businessResult = document.getElementById("businessResult");

if (businessResult) {
    businessResult.innerHTML = "";

    if (!data || (Array.isArray(data) && data.length === 0)) {
        businessResult.innerHTML = "<p>No business profile found.</p>";
    } 
    else if (Array.isArray(data)) {
        data.forEach(business => {
            businessResult.innerHTML += `
                <div class="business-card">
                    <h4>${business.businessName}</h4>
                    <p><strong>Owner:</strong> ${business.ownerName}</p>
                    <p><strong>Type:</strong> ${business.businessType}</p>
                    <p><strong>Contact:</strong> ${business.contact}</p>
                    <p><strong>Role:</strong> ${business.role}</p>
                    <button onclick="deleteBusiness('${business._id}')"
                        style="background:red;color:white;border:none;padding:10px 20px;">
                        Delete
                    </button>
                </div>
            `;
        });
    } 
    else {
        businessResult.innerHTML = `
            <p><strong>Business Name:</strong> ${data.businessName || "-"}</p>
            <p><strong>Owner Name:</strong> ${data.ownerName || "-"}</p>
            <p><strong>Business Type:</strong> ${data.businessType || "-"}</p>
            <p><strong>Contact:</strong> ${data.contact || "-"}</p>
            <p><strong>Role:</strong> ${data.role || "-"}</p>
            <button onclick="deleteBusiness('${data._id}')"
                style="background:red;color:white;border:none;padding:10px 20px;">
                Delete
            </button>
        `;
    }
}
        // ================= EXPENSE =================
    const expenseRes = await fetch(`${API}/expense/${userId}`);
    const expenseData = await expenseRes.json();
    const expense = Array.isArray(expenseData) ? expenseData : [];

    const expenseList = document.getElementById("expenseList");
    if (expenseList) {
        expenseList.innerHTML = "";
        expense.forEach(e => {
            expenseList.innerHTML += `<li>${e.category} - ₹${e.amount}</li>`;
                expenseList.innerHTML += `<button onclick="editExpense('${e._id}', '${e.category}', ${e.amount})">Edit</button>
                <button onclick="deleteExpense('${e._id}')"
                    style="background:red;color:white;border:none;padding:10px 20px;">
                    Delete
                </button>`;
                
        });
    }

    // ================= MARKETING =================
    const marketingRes = await fetch(`${API}/marketing/${userId}`);
    const marketingData = await marketingRes.json();
    const marketing = Array.isArray(marketingData) ? marketingData : [];

    const marketingList = document.getElementById("marketingList");
    if (marketingList) {
        marketingList.innerHTML = "";
        marketing.forEach(m => {
            marketingList.innerHTML += `<li>₹${m.amount} - ${m.category || "-"}</li>`;
                marketingList.innerHTML += `<button onclick="editMarketing('${m._id}', ${m.amount}, '${m.category || ""}')">Edit</button>
                <button onclick="deleteMarketing('${m._id}')"
                    style="background:red;color:white;border:none;padding:10px 20px;">
                    Delete
                </button>`;

        });
    }

    // ================= TOTAL CALCULATION =================
    const totalExpense =
        expense.reduce((sum, e) => sum + Number(e.amount || 0), 0) +
        marketing.reduce((sum, m) => sum + Number(m.amount || 0), 0);

    document.getElementById("totalExpense").innerText = `₹${totalExpense}`;
    document.getElementById("netProfit").innerText =
        `₹${totalIncome - totalExpense}`;

    renderFinanceChart(totalIncome, totalExpense);



    /* =========================
    STATISTICS CHART
    ========================= */

    function renderFinanceChart(income, expense) {
        const ctx = document.getElementById("financeChart").getContext("2d");

        if (financeChart) {
            financeChart.destroy(); // prevent duplicate chart
        }

        financeChart = new Chart(ctx, {
            type: "bar",
            data: {
                labels: ["Income", "Expense"],
                datasets: [{
                    label: "Amount (₹)",
                    data: [income, expense],
                    backgroundColor: [
                        "#22c55e", // green
                        "#ef4444"  // red
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

}
/* =========================
   NAVIGATION
========================= */

function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
    document.getElementById(id).classList.remove("hidden");
}

/* =========================
   AUTO LOAD
========================= */

if (location.pathname.includes("dashboard")) {
    showSection("overview");

    loadDashboard();
    loadProducts();
    loadExpenses();
    loadMarketing();
    loadSales();
}
document.addEventListener("change", function (e) {
    if (e.target.id === "salesProduct" || e.target.id === "salesQty") {
        calculateTotal();
    }
});

function calculateTotal() {
    const product = document.getElementById("salesProduct");
    const qty = document.getElementById("salesQty");

    if (!product || !qty) return;

    const selected = product.options[product.selectedIndex];
    const price = Number(selected?.dataset.price || 0);
    const quantity = Number(qty.value || 0);

    const total = price * quantity;

    document.getElementById("salesTotal").innerText = total;
}