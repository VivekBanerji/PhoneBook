const API_URL = "https://dummyjson.com/users";

const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const searchInput = document.getElementById("search");
const contactList = document.getElementById("contactList");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("error");
const submitBtn = document.getElementById("submitBtn");

let contacts = [];
let editId = null;


// Fetch contacts
async function fetchContacts() {

    try {

        loading.style.display = "block";
        errorMessage.textContent = "";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch contacts");
        }

        const data = await response.json();

        contacts = data.users.map(user => ({
            id: user.id,
            name: `${user.firstName} ${user.lastName}`,
            phone: user.phone
        }));

        displayContacts(contacts);

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        loading.style.display = "none";
    }
}


// Display contacts
function displayContacts(data) {

    contactList.innerHTML = "";

    if (data.length === 0) {

        contactList.innerHTML = "<p>No contacts found.</p>";
        return;
    }

    data.forEach(contact => {

        const contactDiv = document.createElement("div");

        contactDiv.className = "contact";

        contactDiv.innerHTML = `
            <div class="contact-info">
                <h3>${contact.name}</h3>
                <p>${contact.phone}</p>
            </div>

            <div class="actions">
                <button class="edit"
                    onclick="editContact(${contact.id})">
                    Edit
                </button>

                <button class="delete"
                    onclick="deleteContact(${contact.id})">
                    Delete
                </button>
            </div>
        `;

        contactList.appendChild(contactDiv);
    });
}


// Add / Update contact
contactForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !phone) {
        errorMessage.textContent = "Please enter name and phone number.";
        return;
    }

    if (editId === null) {

        // POST request
        try {

            const response = await fetch(API_URL + "/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    firstName: name,
                    phone: phone
                })
            });

            if (!response.ok) {
                throw new Error("Failed to add contact");
            }

            const newContact = await response.json();

            contacts.push({
                id: newContact.id,
                name: name,
                phone: phone
            });

            alert("Contact added successfully!");

        } catch (error) {

            errorMessage.textContent = error.message;
        }

    } else {

        // PUT request
        try {

            const response = await fetch(`${API_URL}/${editId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    firstName: name,
                    phone: phone
                })
            });

            if (!response.ok) {
                throw new Error("Failed to update contact");
            }

            const index = contacts.findIndex(
                contact => contact.id === editId
            );

            contacts[index].name = name;
            contacts[index].phone = phone;

            alert("Contact updated successfully!");

        } catch (error) {

            errorMessage.textContent = error.message;
        }

        editId = null;
        submitBtn.textContent = "Add Contact";
    }

    contactForm.reset();
    displayContacts(contacts);
});


// Edit contact
function editContact(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );

    if (!contact) return;

    nameInput.value = contact.name;
    phoneInput.value = contact.phone;

    editId = id;

    submitBtn.textContent = "Update Contact";
}


// Delete contact
async function deleteContact(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this contact?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete contact");
        }

        contacts = contacts.filter(
            contact => contact.id !== id
        );

        displayContacts(contacts);

        alert("Contact deleted successfully!");

    } catch (error) {

        errorMessage.textContent = error.message;
    }
}


// Search contacts
searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase();

    const filteredContacts = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchValue) ||
        contact.phone.toLowerCase().includes(searchValue)
    );

    displayContacts(filteredContacts);
});


// Load contacts when page opens
fetchContacts();