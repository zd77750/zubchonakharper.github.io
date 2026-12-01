// FUNCTION 1: Convert JSON text into a JavaScript object.
function loadTxt() {
    const test = '[{"name":"Daniel","age":24,"gender":"male"}]';
    const person = JSON.parse(test);
    let student = person[0];

    document.getElementById("firstResult").textContent =
        student.name + ", " + student.age + ", " + student.gender;
}

// FUNCTION 2: Convert a JavaScript object into JSON text.
function stringifyTxt() {
    const student = {name: "Daniel", age: 24, gender: "male"};
    const text = JSON.stringify(student);

    document.getElementById("secondResult").textContent = text;
}

// FUNCTION 3: Request users from a public API and handle errors.
function loadUsers() {
    document.getElementById("status").textContent = "Loading users...";
    document.getElementById("thirdResult").innerHTML = "";
    document.getElementById("thirdButton").disabled = true;

    fetch("https://jsonplaceholder.typicode.com/users")
        .then(function(response) {
            // Check for HTTP errors before parsing JSON.
            if (!response.ok) {
                throw new Error("Request failed.");
            }
            return response.json();
        })
        .then(function(data) {
            displayUsers(data);
            document.getElementById("status").textContent =
                "Successfully loaded " + data.length + " users.";
            document.getElementById("thirdButton").disabled = false;
        })
        .catch(function(error) {
            document.getElementById("status").textContent =
                "Error: Unable to load users.";
            document.getElementById("thirdButton").disabled = false;
        });
}

// FUNCTION 4: Loop through the users and display their names and emails.
function displayUsers(users) {
    for (let i = 0; i < users.length; i++) {
        let item = document.createElement("li");
        item.textContent = users[i].name + " - " + users[i].email;
        document.getElementById("thirdResult").appendChild(item);
    }
}
