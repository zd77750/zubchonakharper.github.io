// Find the form in the HTML document.
let pizzaForm = document.getElementById("pizzaForm");

// Store one customer's information.
function Customer(name, address, phone) {
    this.name = name;
    this.address = address;
    this.phone = phone;
}

// Connect HTML events to separate processing functions.
document.getElementById("addPizza").addEventListener("click", addPizza);
form.addEventListener("input", updateOrder);
form.addEventListener("submit", submitOrder);

// Each Pizza gets its OWN toppings array, size and crust.
function Pizza(size, crust, toppings) {
    this.size = size;
    this.crust = crust;
    this.toppings = toppings;
    this.price = 0;
}

// An Order contains a Customer and an array of Pizza objects.
function Order() {
    this.customer = new Customer("", "", "");
    this.pizzas = [];
    this.comments = "";
    this.subtotal = 0;
    this.tax = 0;
    this.total = 0;
}

let order = new Order();
let nextPizzaId = 1;
let submitting = false;
let toppingChoices = ["Extra Cheese", "Pepperoni", "Sausage", "Chicken", "Bacon", "Anchovies"];
let form = document.getElementById("pizzaForm");

// Create another independent pizza section. Existing selections stay intact.
function addPizza() {
    if (submitting) { return; }
    let id = nextPizzaId;
    nextPizzaId++;
    let box = document.createElement("fieldset");
    box.className = "pizza";
    box.id = "pizza" + id;
    let html = '<legend>Pizza ' + id + '</legend>';
    html += '<h3>Size / base price / price per topping</h3>';
    html += '<label><input type="radio" name="size' + id + '" value="Small" checked> Small: $8.00 / $0.75</label>';
    html += '<label><input type="radio" name="size' + id + '" value="Medium"> Medium: $10.00 / $1.00</label>';
    html += '<label><input type="radio" name="size' + id + '" value="Large"> Large: $12.00 / $1.50</label>';
    html += '<label><input type="radio" name="size' + id + '" value="XL"> XL: $14.00 / $2.00</label>';
    html += '<h3>Crust</h3>';
    html += '<label><input type="radio" name="crust' + id + '" value="Thin" checked> Thin (included)</label>';
    html += '<label><input type="radio" name="crust' + id + '" value="Pan"> Pan (+$2.00)</label>';
    html += '<label><input type="radio" name="crust' + id + '" value="Stuffed"> Stuffed (+$3.00)</label>';
    html += '<h3>Toppings</h3><p>Regular cheese is included. Check or uncheck any toppings.</p>';
    for (let i = 0; i < toppingChoices.length; i++) {
        html += '<label><input type="checkbox" name="topping' + id + '" value="' + toppingChoices[i] + '"> ' + toppingChoices[i] + '</label>';
    }
    html += '<button type="button">Remove This Pizza</button>';
    box.innerHTML = html;
    box.querySelector("button").addEventListener("click", function () {
        removePizza(box);
    });
    document.getElementById("pizzaList").appendChild(box);
    updateOrder();
}

// Display every pizza plus the order's subtotal, tax and total.
function displayOrder() {
    let summary = document.getElementById("orderSummary");
    summary.textContent = "";
    for (let i = 0; i < order.pizzas.length; i++) {
        let pizza = order.pizzas[i];
        let toppings = pizza.toppings.join(", ");
        if (toppings === "") { toppings = "Regular cheese only"; }
        let paragraph = document.createElement("p");
        paragraph.textContent = "Pizza " + (i + 1) + ": " + pizza.size + ", " + pizza.crust + "; " + toppings + " — " + money(pizza.price);
        summary.appendChild(paragraph);
    }
    let totals = document.createElement("p");
    totals.textContent = "Pizzas: " + order.pizzas.length + " | Subtotal: " + money(order.subtotal) + " | Tax (10%): " + money(order.tax) + " | Total: " + money(order.total);
    summary.appendChild(totals);
}

// Return the base and topping prices for a size. Use cents for calculations.
function getSizePrices(size) {
    if (size === "Small") { return {base: 800, topping: 75}; }
    if (size === "Medium") { return {base: 1000, topping: 100}; }
    if (size === "Large") { return {base: 1200, topping: 150}; }
    if (size === "XL") { return {base: 1400, topping: 200}; }
    throw new Error("Please choose a valid pizza size.");
}

// Read all pizza sections and build fresh Pizza objects with nested arrays.
function readPizzas() {
    let boxes = document.querySelectorAll(".pizza");
    let pizzas = [];
    for (let i = 0; i < boxes.length; i++) {
        let size = boxes[i].querySelector('input[name^="size"]:checked');
        let crust = boxes[i].querySelector('input[name^="crust"]:checked');
        if (!size || !crust) { throw new Error("Select a size and crust for every pizza."); }
        let checked = boxes[i].querySelectorAll('input[type="checkbox"]:checked');
        let toppings = [];
        for (let j = 0; j < checked.length; j++) {
            toppings.push(checked[j].value);
        }
        let pizza = new Pizza(size.value, crust.value, toppings);
        pizza.price = calculatePizza(pizza) / 100;
        pizzas.push(pizza);
    }
    return pizzas;
}

// Refresh the objects and summary after any input changes.
function updateOrder() {
    if (submitting) { return; }
    document.getElementById("status").textContent = "";
    document.getElementById("orderError").textContent = "";
    try {
        order.customer = new Customer(
            document.getElementById("customerName").value.trim(),
            document.getElementById("address").value.trim(),
            document.getElementById("phone").value.trim()
        );
        order.comments = document.getElementById("comments").value.trim();
        order.pizzas = readPizzas();
        calculateTotals();
        displayOrder();
        return true;
    } catch (error) {
        document.getElementById("orderError").textContent = error.message;
        document.getElementById("orderSummary").textContent = "Correct the pizza selections to calculate this order.";
        return false;
    }
}

// Calculate a single pizza, including its crust and toppings.
function calculatePizza(pizza) {
    let prices = getSizePrices(pizza.size);
    let crustCents = 0;
    if (pizza.crust === "Pan") { crustCents = 200; }
    else if (pizza.crust === "Stuffed") { crustCents = 300; }
    else if (pizza.crust !== "Thin") { throw new Error("Please choose a valid crust."); }
    for (let i = 0; i < pizza.toppings.length; i++) {
        if (toppingChoices.indexOf(pizza.toppings[i]) === -1) {
            throw new Error("Please choose a valid topping.");
        }
    }
    return prices.base + crustCents + pizza.toppings.length * prices.topping;
}

function updateOrder() {
    // Find the selected radio buttons.
    let size = document.querySelector(
        'input[name="size"]:checked'
    ).value;

    let crust = document.querySelector(
        'input[name="crust"]:checked'
    ).value;

    let quantityField = document.getElementById("quantity");
    let summary = document.getElementById("orderSummary");

    // Clear an earlier review message after the order changes.
    document.getElementById("orderMessage").textContent = "";

    if (!quantityField.checkValidity()) {
        summary.textContent =
            "Please enter a whole number from 1 to 10.";
        return;
    }

    let quantity = Number(quantityField.value);

    // Determine the base price from the selected size.
    let sizePrice = 8;

    if (size === "Medium") {
        sizePrice = 10;
    } else if (size === "Large") {
        sizePrice = 12;
    } else if (size === "XL") {
        sizePrice = 14;
    }

    // Determine the additional crust charge.
    let crustPrice = 0;

    if (crust === "Pan") {
        crustPrice = 2;
    } else if (crust === "Stuffed") {
        crustPrice = 3;
    }

    // This creates a NodeList containing checked toppings.
    let toppings = document.querySelectorAll(
        'input[name="topping"]:checked'
    );

    let toppingNames = "";

    // Loop through the selected toppings.
    for (let i = 0; i < toppings.length; i++) {
        if (i > 0) {
            toppingNames += ", ";
        }

        toppingNames += toppings[i].value;
    }

    if (toppings.length === 0) {
        toppingNames = "Regular cheese only";
    }

    // Each selected topping costs $1 per pizza.
    let toppingPrice = toppings.length * 1;
    let pizzaPrice = sizePrice + crustPrice + toppingPrice;
    let totalPrice = pizzaPrice * quantity;

    // Remove only the selected pizza, then recalculate the order.
function removePizza(box) {
    if (submitting) { return; }
    box.remove();
    updateOrder();
}

// Validate customer fields, comments and the presence of at least one pizza.
function validateOrder() {
    let valid = true;
    let name = document.getElementById("customerName");
    let address = document.getElementById("address");
    let phone = document.getElementById("phone");
    let comments = document.getElementById("comments");
    name.setCustomValidity("");
    address.setCustomValidity("");
    phone.setCustomValidity("");
    comments.setCustomValidity("");
    if (name.value.trim().length < 2) { name.setCustomValidity("Enter a name with at least 2 characters."); }
    if (address.value.trim().length < 5) { address.setCustomValidity("Enter a delivery address with at least 5 characters."); }
    // Accept common US formatting, then check for exactly ten digits.
    let digits = phone.value.replace(/\D/g, "");
    if (!/^[0-9 ()+.-]+$/.test(phone.value) || digits.length !== 10) {
        phone.setCustomValidity("Enter a 10-digit phone number, such as 847-555-0123.");
    }
    if (comments.value.length > 500) { comments.setCustomValidity("Keep comments to 500 characters."); }
    let fields = [name, address, phone, comments];
    let errors = ["nameError", "addressError", "phoneError", "commentsError"];
    for (let i = 0; i < fields.length; i++) {
        document.getElementById(errors[i]).textContent = fields[i].validationMessage;
        if (!fields[i].checkValidity()) { valid = false; }
    }
    if (order.pizzas.length === 0) {
        document.getElementById("orderError").textContent = "Add at least one pizza before submitting.";
        valid = false;
    }
    return valid;
}

// Freeze the form during submission so the receipt matches what was sent.
function setSubmitting(value) {
    submitting = value;
    let controls = form.querySelectorAll("input, textarea, button");
    for (let i = 0; i < controls.length; i++) { controls[i].disabled = value; }
}

    // Template literals insert variables into the HTML.
    summary.innerHTML = `
        <p><strong>Size:</strong> ${size}</p>
        <p><strong>Crust:</strong> ${crust}</p>
        <p><strong>Toppings:</strong> ${toppingNames}</p>
        <p><strong>Number of pizzas:</strong> ${quantity}</p>
        <p><strong>Price per pizza:</strong>
            $${pizzaPrice.toFixed(2)}</p>
        <p><strong>Order subtotal:</strong>
            $${totalPrice.toFixed(2)}</p>
        <p>Demo prices exclude tax and delivery.</p>
    `;
}

function reviewOrder(event) {
    // Keep the demo form from submitting and reloading the page.
    event.preventDefault();

    let customerName =
        document.getElementById("customerName").value.trim();

    let message = document.getElementById("orderMessage");

    if (customerName === "") {
        message.textContent = "Please enter your name.";
        message.style.color = "#800000";
        return;
    }

    // Use textContent to display customer-entered text safely.
    message.textContent =
        "Thank you, " + customerName +
        "! Your demo order is ready for review. " +
        "No real order was sent.";

    // Change CSS through the DOM.
    message.style.color = "darkgreen";
}


// Convert the nested Order object to JSON text for an AJAX POST request.
function sendOrder() {
    return fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: {"Content-Type": "application/json; charset=UTF-8"},
        body: JSON.stringify(order)
    });
}

// Check the HTTP response and parse the returned JSON.
function readResponse(response) {
    if (!response.ok) { throw new Error("Server error: " + response.status); }
    return response.json();
}

// Only report success after a valid response arrives.
function showSuccess(data) {
    if (!data || !data.id) { throw new Error("The server returned an invalid response."); }
    setSubmitting(false);
    document.getElementById("status").textContent = "Demo request succeeded. Response ID: " + data.id + ". Total: " + money(order.total) + ". JSONPlaceholder does not save or deliver this order.";
}

// Handle network, HTTP or invalid-JSON errors. Keep the order for retrying.
function showFailure(error) {
    setSubmitting(false);
    document.getElementById("status").textContent = "Submission failed: " + error.message + ". Your order is still here. Check your connection and try again.";
}

// Coordinate validation and submission without reloading the page.
function submitOrder(event) {
    event.preventDefault();
    if (submitting) { return; }
    let pizzasValid = updateOrder();
    let fieldsValid = validateOrder();
    if (!pizzasValid || !fieldsValid) { return; }
    setSubmitting(true);
    document.getElementById("status").textContent = "Sending demo order...";
    sendOrder().then(readResponse).then(showSuccess).catch(showFailure);
}

// Display the starting order when the page loads.
updateOrder();

// Start with one pizza; Add Another Pizza creates additional independent ones.
addPizza();